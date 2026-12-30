import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminAuthGuard } from '../auth/auth.guard';
import { RecordEventDto } from './analytics.dto';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller()
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Post('analytics/event')
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  recordEvent(@Body() dto: RecordEventDto) {
    return this.analytics.recordEvent(dto);
  }

  @Get('admin/analytics/stats')
  @UseGuards(AdminAuthGuard)
  getStats() {
    return this.analytics.getStats();
  }

  @Delete('admin/analytics/reset')
  @UseGuards(AdminAuthGuard)
  resetStats() {
    return this.analytics.resetStats();
  }
}
