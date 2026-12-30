import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../auth/auth.guard';
import {
  CreateProjectDto,
  CreateSkillDto,
  CreateSocialLinkDto,
  CreateSoftwareDto,
  ReorderIdsDto,
  UpdateProjectDto,
  UpdateSkillDto,
  UpdateSocialLinkDto,
  UpdateSoftwareDto,
} from './dto/items.dto';
import { UpdateContentDto } from './dto/update-content.dto';
import { PortfolioService } from './portfolio.service';

@ApiTags('Portfolio & CMS')
@Controller()
export class PortfolioController {
  constructor(private readonly portfolio: PortfolioService) {}

  @Get('portfolio')
  getPublicPortfolio() {
    return this.portfolio.getPublicPortfolio();
  }

  @Get('admin/portfolio')
  @UseGuards(AdminAuthGuard)
  getAdminPortfolio() {
    return this.portfolio.getAdminPortfolio();
  }

  @Patch('admin/content')
  @UseGuards(AdminAuthGuard)
  updateContent(@Body() dto: UpdateContentDto) {
    return this.portfolio.updateContent(dto);
  }

  // Skills
  @Get('admin/skills')
  @UseGuards(AdminAuthGuard)
  listSkills() {
    return this.portfolio.listSkills();
  }

  @Post('admin/skills')
  @UseGuards(AdminAuthGuard)
  createSkill(@Body() dto: CreateSkillDto) {
    return this.portfolio.createSkill(dto);
  }

  @Patch('admin/skills/reorder')
  @UseGuards(AdminAuthGuard)
  reorderSkills(@Body() dto: ReorderIdsDto) {
    return this.portfolio.reorderSkills(dto.ids);
  }

  @Patch('admin/skills/:id')
  @UseGuards(AdminAuthGuard)
  updateSkill(@Param('id') id: string, @Body() dto: UpdateSkillDto) {
    return this.portfolio.updateSkill(id, dto);
  }

  @Delete('admin/skills/:id')
  @UseGuards(AdminAuthGuard)
  deleteSkill(@Param('id') id: string) {
    return this.portfolio.deleteSkill(id);
  }

  // Software Tools
  @Get('admin/software')
  @UseGuards(AdminAuthGuard)
  listSoftware() {
    return this.portfolio.listSoftware();
  }

  @Post('admin/software')
  @UseGuards(AdminAuthGuard)
  createSoftware(@Body() dto: CreateSoftwareDto) {
    return this.portfolio.createSoftware(dto);
  }

  @Patch('admin/software/reorder')
  @UseGuards(AdminAuthGuard)
  reorderSoftware(@Body() dto: ReorderIdsDto) {
    return this.portfolio.reorderSoftware(dto.ids);
  }

  @Patch('admin/software/:id')
  @UseGuards(AdminAuthGuard)
  updateSoftware(@Param('id') id: string, @Body() dto: UpdateSoftwareDto) {
    return this.portfolio.updateSoftware(id, dto);
  }

  @Delete('admin/software/:id')
  @UseGuards(AdminAuthGuard)
  deleteSoftware(@Param('id') id: string) {
    return this.portfolio.deleteSoftware(id);
  }

  // Projects
  @Get('admin/projects')
  @UseGuards(AdminAuthGuard)
  listProjects() {
    return this.portfolio.listProjects();
  }

  @Post('admin/projects')
  @UseGuards(AdminAuthGuard)
  createProject(@Body() dto: CreateProjectDto) {
    return this.portfolio.createProject(dto);
  }

  @Patch('admin/projects/reorder')
  @UseGuards(AdminAuthGuard)
  reorderProjects(@Body() dto: ReorderIdsDto) {
    return this.portfolio.reorderProjects(dto.ids);
  }

  @Patch('admin/projects/:id')
  @UseGuards(AdminAuthGuard)
  updateProject(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.portfolio.updateProject(id, dto);
  }

  @Delete('admin/projects/:id')
  @UseGuards(AdminAuthGuard)
  deleteProject(@Param('id') id: string) {
    return this.portfolio.deleteProject(id);
  }

  // Social Links
  @Get('admin/socials')
  @UseGuards(AdminAuthGuard)
  listSocials() {
    return this.portfolio.listSocials();
  }

  @Post('admin/socials')
  @UseGuards(AdminAuthGuard)
  createSocial(@Body() dto: CreateSocialLinkDto) {
    return this.portfolio.createSocial(dto);
  }

  @Patch('admin/socials/reorder')
  @UseGuards(AdminAuthGuard)
  reorderSocials(@Body() dto: ReorderIdsDto) {
    return this.portfolio.reorderSocials(dto.ids);
  }

  @Patch('admin/socials/:id')
  @UseGuards(AdminAuthGuard)
  updateSocial(@Param('id') id: string, @Body() dto: UpdateSocialLinkDto) {
    return this.portfolio.updateSocial(id, dto);
  }

  @Delete('admin/socials/:id')
  @UseGuards(AdminAuthGuard)
  deleteSocial(@Param('id') id: string) {
    return this.portfolio.deleteSocial(id);
  }
}
