import { del, list, put } from '@vercel/blob';
import { MediaService } from './media.service';

jest.mock('@vercel/blob', () => ({
  put: jest.fn(),
  list: jest.fn(),
  del: jest.fn(),
}));

describe('MediaService', () => {
  const originalToken = process.env.BLOB_READ_WRITE_TOKEN;
  const originalVercel = process.env.VERCEL;

  afterEach(() => {
    jest.clearAllMocks();
    if (originalToken === undefined) {
      delete process.env.BLOB_READ_WRITE_TOKEN;
    } else {
      process.env.BLOB_READ_WRITE_TOKEN = originalToken;
    }
    if (originalVercel === undefined) {
      delete process.env.VERCEL;
    } else {
      process.env.VERCEL = originalVercel;
    }
  });

  it('uploads SVG images to Vercel Blob when BLOB_READ_WRITE_TOKEN is configured', async () => {
    process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test_token';
    (put as jest.Mock).mockResolvedValue({
      url: 'https://demo.public.blob.vercel-storage.com/jax-media/logo-123.svg',
    });

    const service = new MediaService();
    const res = await service.saveUploadedImage(
      {
        mimetype: 'image/svg+xml',
        size: 120,
        buffer: Buffer.from('<svg></svg>'),
      } as Express.Multer.File,
      'logo',
    );

    expect(put).toHaveBeenCalledWith(
      expect.stringMatching(/^jax-media\/logo-.*\.svg$/),
      expect.any(Buffer),
      expect.objectContaining({
        access: 'public',
        contentType: 'image/svg+xml',
      }),
    );
    expect(res.path).toBe(
      'https://demo.public.blob.vercel-storage.com/jax-media/logo-123.svg',
    );
  });

  it('generates QR PNG into Vercel Blob when configured', async () => {
    process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test_token';
    (put as jest.Mock).mockResolvedValue({
      url: 'https://demo.public.blob.vercel-storage.com/jax-media/qr-abc.png',
    });

    const service = new MediaService();
    const res = await service.generateQrCode('tel:+959967374114');

    expect(put).toHaveBeenCalledWith(
      expect.stringMatching(/^jax-media\/qr-.*\.png$/),
      expect.any(Buffer),
      expect.objectContaining({
        access: 'public',
        contentType: 'image/png',
      }),
    );
    expect(res.path).toContain('blob.vercel-storage.com');
  });

  it('deletes Vercel Blob URLs and ignores static /seed/* assets', async () => {
    process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test_token';
    const service = new MediaService();

    await service.deleteMedia('/seed/profile-photo.svg');
    expect(del).not.toHaveBeenCalled();

    const blobUrl =
      'https://demo.public.blob.vercel-storage.com/jax-media/profile-1.webp';
    await service.deleteMedia(blobUrl);
    expect(del).toHaveBeenCalledWith(blobUrl);
  });

  it('lists media from Vercel Blob when configured', async () => {
    process.env.BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_test_token';
    (list as jest.Mock).mockResolvedValue({
      blobs: [
        {
          pathname: 'jax-media/test.webp',
          url: 'https://demo.public.blob.vercel-storage.com/jax-media/test.webp',
          size: 4200,
          uploadedAt: new Date('2026-12-29T10:00:00.000Z'),
        },
      ],
    });

    const service = new MediaService();
    const files = await service.listMedia();
    expect(files).toHaveLength(1);
    expect(files[0].name).toBe('test.webp');
  });
});
