import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateContactMessageDto,
  UpdateContactMessageDto,
} from './messages.dto';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async submitMessage(dto: CreateContactMessageDto) {
    const name = dto.name.trim();
    const email = dto.email.trim();
    const message = dto.message.trim();

    // Honeypot trap filled -> pretend success without polluting inbox or emailing
    if (dto.trap && dto.trap.trim().length > 0) {
      return { ok: true };
    }

    const created = await this.prisma.contactMessage.create({
      data: {
        name,
        email,
        message,
        adminNote: '',
      },
    });

    void this.trySendEmailNotification(name, email, message);

    return { ok: true, id: created.id };
  }

  private async trySendEmailNotification(
    name: string,
    email: string,
    message: string,
  ) {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASS');
    if (!host || !user || !pass) return;

    try {
      const content = await this.prisma.siteContent.findUnique({
        where: { id: 1 },
        select: { email: true, displayName: true },
      });
      const to =
        this.config.get<string>('CONTACT_NOTIFY_TO') || content?.email || user;
      const from = this.config.get<string>('SMTP_FROM') || user;
      const port = Number(this.config.get<string>('SMTP_PORT') || 587);

      const transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from,
        to,
        replyTo: email,
        subject: `New portfolio message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      });
    } catch (err) {
      this.logger.warn(
        `Optional SMTP notification failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async listMessages(filter?: 'all' | 'unread' | 'read', search?: string) {
    const where: Record<string, unknown> = {};
    if (filter === 'unread') where.isRead = false;
    if (filter === 'read') where.isRead = true;

    const rows = await this.prisma.contactMessage.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      take: 300,
    });

    if (!search || !search.trim()) return rows;
    const q = search.trim().toLowerCase();
    return rows.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q),
    );
  }

  async updateMessage(id: string, dto: UpdateContactMessageDto) {
    const found = await this.prisma.contactMessage.findUnique({
      where: { id },
    });
    if (!found) throw new NotFoundException('Message not found');

    return this.prisma.contactMessage.update({
      where: { id },
      data: {
        ...(dto.isRead !== undefined && { isRead: dto.isRead }),
        ...(dto.adminNote !== undefined && { adminNote: dto.adminNote.trim() }),
      },
    });
  }

  async markAllRead() {
    await this.prisma.contactMessage.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
    return { ok: true };
  }

  async deleteMessage(id: string) {
    const found = await this.prisma.contactMessage.findUnique({
      where: { id },
    });
    if (!found) throw new NotFoundException('Message not found');
    await this.prisma.contactMessage.delete({ where: { id } });
    return { ok: true };
  }
}
