import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Response } from 'express';
import { ChangePasswordDto, LoginDto, UpdateProfileDto } from './auth.dto';
import {
  AdminAuthGuard,
  AuthenticatedRequest,
  SESSION_COOKIE_NAME,
} from './auth.guard';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {}

  private cookieOptions() {
    const isSecure =
      this.config.get<string>('COOKIE_SECURE') === 'true' ||
      process.env.VERCEL === '1';
    const rawSameSite = (
      this.config.get<string>('COOKIE_SAMESITE') || 'lax'
    ).toLowerCase();
    const sameSite: 'lax' | 'none' | 'strict' =
      rawSameSite === 'none'
        ? 'none'
        : rawSameSite === 'strict'
          ? 'strict'
          : 'lax';

    return {
      httpOnly: true,
      secure: sameSite === 'none' ? true : isSecure,
      sameSite,
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto);
    res.cookie(SESSION_COOKIE_NAME, result.accessToken, this.cookieOptions());
    return result;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    const { httpOnly, secure, sameSite, path } = this.cookieOptions();
    res.clearCookie(SESSION_COOKIE_NAME, { httpOnly, secure, sameSite, path });
    return { ok: true };
  }

  @Get('me')
  @UseGuards(AdminAuthGuard)
  async me(@Req() req: AuthenticatedRequest) {
    return this.authService.getMe(req.user!.sub);
  }

  @Patch('profile')
  @UseGuards(AdminAuthGuard)
  async updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateProfileDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.updateProfile(req.user!.sub, dto);
    res.cookie(SESSION_COOKIE_NAME, result.accessToken, this.cookieOptions());
    return result.user;
  }

  @Patch('password')
  @UseGuards(AdminAuthGuard)
  async changePassword(
    @Req() req: AuthenticatedRequest,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(req.user!.sub, dto);
  }
}
