import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class UpdateContentDto {
  @IsOptional()
  @IsString()
  @MaxLength(200)
  seoTitle?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  seoDescription?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  eyebrow?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  greeting?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  taglineLine1?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  taglineLine2?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  photoCaption?: string;

  @IsOptional()
  @IsBoolean()
  showPhotoCaption?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  profilePhotoPath?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  heroPrimaryCtaLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  heroSecondaryCtaLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  heroScrollLabel?: string;

  @IsOptional()
  @IsBoolean()
  showAbout?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  aboutEyebrow?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  aboutHeading?: string;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  aboutText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  resumeLabel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  resumeUrl?: string;

  @IsOptional()
  @IsBoolean()
  showSkills?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  skillsEyebrow?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  skillsHeading?: string;

  @IsOptional()
  @IsBoolean()
  showSoftware?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  softwareHeading?: string;

  @IsOptional()
  @IsBoolean()
  showProjects?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  projectsEyebrow?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  projectsHeading?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  projectLinkLabel?: string;

  @IsOptional()
  @IsBoolean()
  showContact?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  contactEyebrow?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactHeading?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1500)
  contactIntro?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  instagram?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  phoneDisplay?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  phoneLink?: string;

  @IsOptional()
  @IsBoolean()
  showQrCard?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  qrImagePath?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  qrCaption?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  footerText?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  headingFont?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  bodyFont?: string;

  @IsOptional()
  @IsIn(['light', 'dark', 'system'])
  defaultTheme?: string;
}
