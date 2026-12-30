import { IsIn, IsOptional, IsString, Length } from 'class-validator';

export class RecordEventDto {
  @IsIn(['visit', 'project_click'])
  kind!: 'visit' | 'project_click';

  @IsOptional()
  @IsString()
  projectId?: string;

  @IsString()
  @Length(8, 64)
  visitorId!: string;
}
