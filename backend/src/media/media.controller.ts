import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { memoryStorage } from 'multer';
import { AdminAuthGuard } from '../auth/auth.guard';
import { MediaService } from './media.service';

class GenerateQrDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  value!: string;
}

class DeleteMediaDto {
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  path!: string;
}

@ApiTags('Media')
@Controller('admin/media')
@UseGuards(AdminAuthGuard)
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 15 * 1024 * 1024 },
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Query('prefix') prefix?: string,
    @Query('max') max?: string,
  ) {
    return this.media.saveUploadedImage(
      file,
      prefix || 'img',
      max ? Number(max) : 1600,
    );
  }

  @Post('generate-qr')
  generateQr(@Body() dto: GenerateQrDto) {
    return this.media.generateQrCode(dto.value);
  }

  @Get()
  list() {
    return this.media.listMedia();
  }

  @Delete()
  remove(@Body() dto: DeleteMediaDto) {
    return this.media.deleteMedia(dto.path);
  }
}
