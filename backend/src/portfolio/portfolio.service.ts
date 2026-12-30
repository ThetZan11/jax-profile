import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateProjectDto,
  CreateSkillDto,
  CreateSocialLinkDto,
  CreateSoftwareDto,
  UpdateProjectDto,
  UpdateSkillDto,
  UpdateSocialLinkDto,
  UpdateSoftwareDto,
} from './dto/items.dto';
import { UpdateContentDto } from './dto/update-content.dto';

@Injectable()
export class PortfolioService {
  constructor(private readonly prisma: PrismaService) {}

  private async ensureContent() {
    const existing = await this.prisma.siteContent.findUnique({
      where: { id: 1 },
    });
    if (existing) return existing;

    return this.prisma.siteContent.create({
      data: {
        id: 1,
        seoDescription:
          'Explore the portfolio of Zayyar Ye Yint, a content creator specializing in video editing, graphic design, and digital storytelling.',
        aboutText:
          'I am a passionate and creative content creator who enjoys crafting engaging visuals, videos and digital experiences. I love making stories through design and brand.',
        contactIntro: 'Have an idea in mind? Let’s bring it to life.',
      },
    });
  }

  async getPublicPortfolio() {
    const [content, skills, software, projects, socials] = await Promise.all([
      this.ensureContent(),
      this.prisma.skill.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.softwareTool.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.project.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
      this.prisma.socialLink.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);

    return { content, skills, software, projects, socials };
  }

  async getAdminPortfolio() {
    const [content, skills, software, projects, socials, clickGroups] =
      await Promise.all([
        this.ensureContent(),
        this.prisma.skill.findMany({
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        }),
        this.prisma.softwareTool.findMany({
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        }),
        this.prisma.project.findMany({
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        }),
        this.prisma.socialLink.findMany({
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        }),
        this.prisma.siteEvent.groupBy({
          by: ['projectId'],
          where: { kind: 'project_click', projectId: { not: null } },
          _count: { _all: true },
        }),
      ]);

    const clickMap = new Map<string, number>();
    for (const group of clickGroups) {
      if (group.projectId) {
        clickMap.set(group.projectId, group._count._all);
      }
    }

    return {
      content,
      skills,
      software,
      projects: projects.map((project) => ({
        ...project,
        clicks: clickMap.get(project.id) ?? 0,
      })),
      socials,
    };
  }

  async updateContent(dto: UpdateContentDto) {
    await this.ensureContent();

    if (dto.email && dto.email.trim().length > 0) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dto.email.trim())) {
        throw new BadRequestException('Please enter a valid email address');
      }
    }

    const data: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(dto)) {
      if (value !== undefined) {
        data[key] = typeof value === 'string' ? value.trim() : value;
      }
    }

    if (typeof data.instagram === 'string') {
      data.instagram = data.instagram.replace(/^@+/, '');
    }

    if (
      typeof data.phoneDisplay === 'string' &&
      data.phoneLink === undefined
    ) {
      data.phoneLink = data.phoneDisplay.replace(/[^+\d]/g, '');
    }

    return this.prisma.siteContent.update({
      where: { id: 1 },
      data,
    });
  }

  // ---- Skills ----
  async listSkills() {
    return this.prisma.skill.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createSkill(dto: CreateSkillDto) {
    const last = await this.prisma.skill.aggregate({
      _max: { sortOrder: true },
    });
    const nextOrder = dto.sortOrder ?? (last._max.sortOrder ?? 0) + 1;

    return this.prisma.skill.create({
      data: {
        name: dto.name.trim(),
        icon: dto.icon?.trim() || 'sparkles',
        description: dto.description?.trim() || '',
        visible: dto.visible ?? true,
        sortOrder: nextOrder,
      },
    });
  }

  async updateSkill(id: string, dto: UpdateSkillDto) {
    const found = await this.prisma.skill.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Skill not found');

    return this.prisma.skill.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name.trim() }),
        ...(dto.icon !== undefined && { icon: dto.icon.trim() }),
        ...(dto.description !== undefined && {
          description: dto.description.trim(),
        }),
        ...(dto.visible !== undefined && { visible: dto.visible }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
  }

  async reorderSkills(ids: string[]) {
    await this.prisma.$transaction(
      ids.map((id, idx) =>
        this.prisma.skill.update({
          where: { id },
          data: { sortOrder: idx + 1 },
        }),
      ),
    );
    return this.listSkills();
  }

  async deleteSkill(id: string) {
    const found = await this.prisma.skill.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Skill not found');
    await this.prisma.skill.delete({ where: { id } });
    return { ok: true };
  }

  // ---- Software Tools ----
  async listSoftware() {
    return this.prisma.softwareTool.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createSoftware(dto: CreateSoftwareDto) {
    const last = await this.prisma.softwareTool.aggregate({
      _max: { sortOrder: true },
    });
    const nextOrder = dto.sortOrder ?? (last._max.sortOrder ?? 0) + 1;

    return this.prisma.softwareTool.create({
      data: {
        name: dto.name.trim(),
        logoPath: dto.logoPath?.trim() || '',
        visible: dto.visible ?? true,
        sortOrder: nextOrder,
      },
    });
  }

  async updateSoftware(id: string, dto: UpdateSoftwareDto) {
    const found = await this.prisma.softwareTool.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Software tool not found');

    return this.prisma.softwareTool.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name.trim() }),
        ...(dto.logoPath !== undefined && { logoPath: dto.logoPath.trim() }),
        ...(dto.visible !== undefined && { visible: dto.visible }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
  }

  async reorderSoftware(ids: string[]) {
    await this.prisma.$transaction(
      ids.map((id, idx) =>
        this.prisma.softwareTool.update({
          where: { id },
          data: { sortOrder: idx + 1 },
        }),
      ),
    );
    return this.listSoftware();
  }

  async deleteSoftware(id: string) {
    const found = await this.prisma.softwareTool.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Software tool not found');
    await this.prisma.softwareTool.delete({ where: { id } });
    return { ok: true, logoPath: found.logoPath };
  }

  // ---- Projects ----
  async listProjects() {
    return this.prisma.project.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createProject(dto: CreateProjectDto) {
    const last = await this.prisma.project.aggregate({
      _max: { sortOrder: true },
    });
    const nextOrder = dto.sortOrder ?? (last._max.sortOrder ?? 0) + 1;

    if (dto.link && dto.link.trim() && !/^https?:\/\/\S+$/i.test(dto.link.trim())) {
      throw new BadRequestException('Project link must start with http:// or https://');
    }

    return this.prisma.project.create({
      data: {
        title: dto.title.trim(),
        category: dto.category?.trim() || '',
        description: dto.description?.trim() || '',
        link: dto.link?.trim() || '',
        imagePath: dto.imagePath?.trim() || '',
        visible: dto.visible ?? true,
        sortOrder: nextOrder,
      },
    });
  }

  async updateProject(id: string, dto: UpdateProjectDto) {
    const found = await this.prisma.project.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Project not found');

    if (
      dto.link !== undefined &&
      dto.link.trim() &&
      !/^https?:\/\/\S+$/i.test(dto.link.trim())
    ) {
      throw new BadRequestException('Project link must start with http:// or https://');
    }

    return this.prisma.project.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title.trim() }),
        ...(dto.category !== undefined && { category: dto.category.trim() }),
        ...(dto.description !== undefined && {
          description: dto.description.trim(),
        }),
        ...(dto.link !== undefined && { link: dto.link.trim() }),
        ...(dto.imagePath !== undefined && { imagePath: dto.imagePath.trim() }),
        ...(dto.visible !== undefined && { visible: dto.visible }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
  }

  async reorderProjects(ids: string[]) {
    await this.prisma.$transaction(
      ids.map((id, idx) =>
        this.prisma.project.update({
          where: { id },
          data: { sortOrder: idx + 1 },
        }),
      ),
    );
    return this.listProjects();
  }

  async deleteProject(id: string) {
    const found = await this.prisma.project.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Project not found');
    await this.prisma.project.delete({ where: { id } });
    return { ok: true, imagePath: found.imagePath };
  }

  // ---- Social Links ----
  async listSocials() {
    return this.prisma.socialLink.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  async createSocial(dto: CreateSocialLinkDto) {
    const last = await this.prisma.socialLink.aggregate({
      _max: { sortOrder: true },
    });
    const nextOrder = dto.sortOrder ?? (last._max.sortOrder ?? 0) + 1;

    if (!/^https?:\/\/\S+$/i.test(dto.url.trim())) {
      throw new BadRequestException('Social URL must start with http:// or https://');
    }

    return this.prisma.socialLink.create({
      data: {
        platform: dto.platform.trim().toLowerCase(),
        label: dto.label.trim(),
        url: dto.url.trim(),
        visible: dto.visible ?? true,
        sortOrder: nextOrder,
      },
    });
  }

  async updateSocial(id: string, dto: UpdateSocialLinkDto) {
    const found = await this.prisma.socialLink.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Social link not found');

    if (dto.url !== undefined && !/^https?:\/\/\S+$/i.test(dto.url.trim())) {
      throw new BadRequestException('Social URL must start with http:// or https://');
    }

    return this.prisma.socialLink.update({
      where: { id },
      data: {
        ...(dto.platform !== undefined && {
          platform: dto.platform.trim().toLowerCase(),
        }),
        ...(dto.label !== undefined && { label: dto.label.trim() }),
        ...(dto.url !== undefined && { url: dto.url.trim() }),
        ...(dto.visible !== undefined && { visible: dto.visible }),
        ...(dto.sortOrder !== undefined && { sortOrder: dto.sortOrder }),
      },
    });
  }

  async reorderSocials(ids: string[]) {
    await this.prisma.$transaction(
      ids.map((id, idx) =>
        this.prisma.socialLink.update({
          where: { id },
          data: { sortOrder: idx + 1 },
        }),
      ),
    );
    return this.listSocials();
  }

  async deleteSocial(id: string) {
    const found = await this.prisma.socialLink.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Social link not found');
    await this.prisma.socialLink.delete({ where: { id } });
    return { ok: true };
  }
}
