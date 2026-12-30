import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { del, list, put } from '@vercel/blob';
import * as crypto from 'crypto';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as QRCode from 'qrcode';
import sharp from 'sharp';

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/avif',
]);

const BLOB_PREFIX = 'jax-media';

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);
  readonly uploadRoot = path.resolve(process.cwd(), 'uploads');
  readonly customDir = path.join(this.uploadRoot, 'custom');

  private useBlob(): boolean {
    return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  }

  private async ensureDirs() {
    await fs.mkdir(this.customDir, { recursive: true });
  }

  async saveUploadedImage(
    file: Express.Multer.File,
    prefix = 'img',
    maxDim = 1600,
  ) {
    if (!file) {
      throw new BadRequestException('No image file uploaded');
    }
    if (!ALLOWED_MIME.has(file.mimetype)) {
      throw new BadRequestException(
        'Unsupported image format. Use PNG, JPG, WebP, GIF, AVIF, or SVG.',
      );
    }
    if (file.size > 15 * 1024 * 1024) {
      throw new BadRequestException('Image file is too large (15 MB max)');
    }

    const safePrefix =
      prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'img';
    const uid = crypto.randomUUID().slice(0, 12);

    let buffer: Buffer;
    let filename: string;
    let contentType: string;

    if (file.mimetype === 'image/svg+xml') {
      filename = `${safePrefix}-${uid}.svg`;
      buffer = file.buffer;
      contentType = 'image/svg+xml';
    } else {
      const boundedMax = Math.min(Math.max(Number(maxDim) || 1600, 200), 2400);
      filename = `${safePrefix}-${uid}.webp`;
      contentType = 'image/webp';
      buffer = await sharp(file.buffer)
        .rotate()
        .resize({
          width: boundedMax,
          height: boundedMax,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 86 })
        .toBuffer();
    }

    if (this.useBlob()) {
      const blob = await put(`${BLOB_PREFIX}/${filename}`, buffer, {
        access: 'public',
        contentType,
        addRandomSuffix: false,
      });
      return { path: blob.url };
    }

    if (process.env.VERCEL === '1') {
      throw new BadRequestException(
        'BLOB_READ_WRITE_TOKEN is not configured on Vercel. Connect Vercel Blob in Storage settings.',
      );
    }

    await this.ensureDirs();
    const absPath = path.join(this.customDir, filename);
    await fs.writeFile(absPath, buffer);
    return { path: `/uploads/custom/${filename}` };
  }

  async generateQrCode(value: string) {
    const clean = value.trim();
    if (!clean) {
      throw new BadRequestException(
        'Please provide a phone number or link for the QR code',
      );
    }

    const uid = crypto.randomUUID().slice(0, 10);
    const filename = `qr-${uid}.png`;
    const buffer = await QRCode.toBuffer(clean, {
      width: 512,
      margin: 2,
      color: {
        dark: '#261414',
        light: '#ffffff',
      },
    });

    if (this.useBlob()) {
      const blob = await put(`${BLOB_PREFIX}/${filename}`, buffer, {
        access: 'public',
        contentType: 'image/png',
        addRandomSuffix: false,
      });
      return { path: blob.url };
    }

    if (process.env.VERCEL === '1') {
      throw new BadRequestException(
        'BLOB_READ_WRITE_TOKEN is not configured on Vercel. Connect Vercel Blob in Storage settings.',
      );
    }

    await this.ensureDirs();
    const absPath = path.join(this.customDir, filename);
    await fs.writeFile(absPath, buffer);
    return { path: `/uploads/custom/${filename}` };
  }

  async listMedia() {
    if (this.useBlob()) {
      const result = await list({ prefix: `${BLOB_PREFIX}/` });
      return result.blobs
        .map((b) => ({
          name: path.basename(b.pathname),
          path: b.url,
          size: b.size,
          updatedAt:
            b.uploadedAt instanceof Date
              ? b.uploadedAt.toISOString()
              : String(b.uploadedAt),
        }))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    }

    if (process.env.VERCEL === '1') {
      return [];
    }

    await this.ensureDirs();
    const entries = await fs.readdir(this.customDir, { withFileTypes: true });
    const files = await Promise.all(
      entries
        .filter((e) => e.isFile() && !e.name.startsWith('.'))
        .map(async (e) => {
          const stat = await fs.stat(path.join(this.customDir, e.name));
          return {
            name: e.name,
            path: `/uploads/custom/${e.name}`,
            size: stat.size,
            updatedAt: stat.mtime.toISOString(),
          };
        }),
    );
    return files.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async deleteMedia(targetPath: string) {
    if (!targetPath) return { ok: true };

    // Never delete static seed assets
    if (targetPath.startsWith('/seed/') || targetPath.startsWith('/uploads/seed/')) {
      return { ok: true };
    }

    // Vercel Blob URL
    if (
      this.useBlob() &&
      /^https:\/\/[^/]+\.blob\.vercel-storage\.com\//i.test(targetPath)
    ) {
      try {
        await del(targetPath);
      } catch (err) {
        this.logger.warn(
          `Could not delete Vercel Blob object: ${err instanceof Error ? err.message : String(err)}`,
        );
      }
      return { ok: true };
    }

    // Local disk custom file
    if (!targetPath.startsWith('/uploads/custom/')) {
      return { ok: true };
    }
    const filename = path.basename(targetPath);
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      throw new BadRequestException('Invalid file path');
    }
    const absPath = path.join(this.customDir, filename);
    try {
      await fs.unlink(absPath);
    } catch {
      // File may already be deleted
    }
    return { ok: true };
  }
}
