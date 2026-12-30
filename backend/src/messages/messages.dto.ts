import {
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateContactMessageDto {
  @IsString()
  @MinLength(1, { message: 'Please enter your name' })
  @MaxLength(100, { message: 'Name is too long' })
  name!: string;

  @IsEmail({}, { message: 'Please enter a valid email' })
  @MaxLength(191, { message: 'Email is too long' })
  email!: string;

  @IsString()
  @MinLength(1, { message: 'Please write a message' })
  @MaxLength(2000, { message: 'Message is too long (2000 characters max)' })
  message!: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  trap?: string;
}

export class UpdateContactMessageDto {
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  adminNote?: string;
}
