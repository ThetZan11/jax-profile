import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminAuthGuard } from '../auth/auth.guard';
import {
  CreateContactMessageDto,
  UpdateContactMessageDto,
} from './messages.dto';
import { MessagesService } from './messages.service';

@ApiTags('Messages')
@Controller()
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Post('messages')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  submitMessage(@Body() dto: CreateContactMessageDto) {
    return this.messages.submitMessage(dto);
  }

  @Get('admin/messages')
  @UseGuards(AdminAuthGuard)
  listMessages(
    @Query('filter') filter?: 'all' | 'unread' | 'read',
    @Query('search') search?: string,
  ) {
    return this.messages.listMessages(filter, search);
  }

  @Patch('admin/messages/mark-all-read')
  @UseGuards(AdminAuthGuard)
  markAllRead() {
    return this.messages.markAllRead();
  }

  @Patch('admin/messages/:id')
  @UseGuards(AdminAuthGuard)
  updateMessage(
    @Param('id') id: string,
    @Body() dto: UpdateContactMessageDto,
  ) {
    return this.messages.updateMessage(id, dto);
  }

  @Delete('admin/messages/:id')
  @UseGuards(AdminAuthGuard)
  deleteMessage(@Param('id') id: string) {
    return this.messages.deleteMessage(id);
  }
}
