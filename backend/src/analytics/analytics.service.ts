import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RecordEventDto } from './analytics.dto';

function toDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async recordEvent(dto: RecordEventDto) {
    let projectId: string | null = null;
    if (dto.kind === 'project_click' && dto.projectId) {
      const exists = await this.prisma.project.findUnique({
        where: { id: dto.projectId },
        select: { id: true },
      });
      if (!exists) return { ok: true };
      projectId = exists.id;
    }

    await this.prisma.siteEvent.create({
      data: {
        kind: dto.kind,
        projectId,
        visitorId: dto.visitorId.trim(),
      },
    });

    return { ok: true };
  }

  async getStats() {
    const now = new Date();
    const startOfToday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysStart = new Date(
      startOfToday.getTime() - 13 * 24 * 60 * 60 * 1000,
    );

    const [
      visitsTotal,
      visits7d,
      visitsToday,
      clicksTotal,
      allVisitVisitors,
      recent7dVisitors,
      recent14dVisits,
      projects,
      clickGroups,
      unreadMessages,
      totalMessages,
      skillsCount,
      softwareCount,
    ] = await Promise.all([
      this.prisma.siteEvent.count({ where: { kind: 'visit' } }),
      this.prisma.siteEvent.count({
        where: { kind: 'visit', createdAt: { gte: sevenDaysAgo } },
      }),
      this.prisma.siteEvent.count({
        where: { kind: 'visit', createdAt: { gte: startOfToday } },
      }),
      this.prisma.siteEvent.count({ where: { kind: 'project_click' } }),
      this.prisma.siteEvent.findMany({
        where: { kind: 'visit' },
        select: { visitorId: true },
        distinct: ['visitorId'],
      }),
      this.prisma.siteEvent.findMany({
        where: { kind: 'visit', createdAt: { gte: sevenDaysAgo } },
        select: { visitorId: true },
        distinct: ['visitorId'],
      }),
      this.prisma.siteEvent.findMany({
        where: { kind: 'visit', createdAt: { gte: fourteenDaysStart } },
        select: { visitorId: true, createdAt: true },
      }),
      this.prisma.project.findMany({
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        select: { id: true, title: true, sortOrder: true, visible: true },
      }),
      this.prisma.siteEvent.groupBy({
        by: ['projectId'],
        where: { kind: 'project_click', projectId: { not: null } },
        _count: { _all: true },
      }),
      this.prisma.contactMessage.count({ where: { isRead: false } }),
      this.prisma.contactMessage.count(),
      this.prisma.skill.count(),
      this.prisma.softwareTool.count(),
    ]);

    // Build 14-day daily buckets
    const dailyMap = new Map<
      string,
      { day: string; visits: number; visitorsSet: Set<string> }
    >();
    for (let i = 0; i < 14; i++) {
      const d = new Date(fourteenDaysStart.getTime() + i * 24 * 60 * 60 * 1000);
      const key = toDayKey(d);
      dailyMap.set(key, { day: key, visits: 0, visitorsSet: new Set() });
    }

    for (const row of recent14dVisits) {
      const key = toDayKey(row.createdAt);
      const bucket = dailyMap.get(key);
      if (bucket) {
        bucket.visits += 1;
        bucket.visitorsSet.add(row.visitorId);
      }
    }

    const daily = Array.from(dailyMap.values()).map((b) => ({
      day: b.day,
      visits: b.visits,
      visitors: b.visitorsSet.size,
    }));

    const clickMap = new Map<string, number>();
    for (const group of clickGroups) {
      if (group.projectId) {
        clickMap.set(group.projectId, group._count._all);
      }
    }

    const projectClicks = projects
      .map((p) => ({
        projectId: p.id,
        title: p.title,
        visible: p.visible,
        clicks: clickMap.get(p.id) ?? 0,
      }))
      .sort((a, b) => b.clicks - a.clicks);

    return {
      visitsTotal,
      visitorsTotal: allVisitVisitors.length,
      visits7d,
      visitors7d: recent7dVisitors.length,
      visitsToday,
      clicksTotal,
      unreadMessages,
      totalMessages,
      skillsCount,
      softwareCount,
      projectsCount: projects.length,
      daily,
      projectClicks,
    };
  }

  async resetStats() {
    await this.prisma.siteEvent.deleteMany();
    return { ok: true };
  }
}
