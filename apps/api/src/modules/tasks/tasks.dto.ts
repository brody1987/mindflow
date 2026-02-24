import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsIn,
  IsNotEmpty,
  IsObject,
} from 'class-validator';

export class CreateTaskDto {
  @ApiProperty({ example: 'Review design mockups' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  stage_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  flow_id?: string;

  @ApiPropertyOptional({ enum: ['low', 'medium', 'high', 'urgent'] })
  @IsString()
  @IsOptional()
  @IsIn(['low', 'medium', 'high', 'urgent'])
  priority?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  due_date?: string;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}

export class UpdateTaskDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: ['low', 'medium', 'high', 'urgent'] })
  @IsString()
  @IsOptional()
  @IsIn(['low', 'medium', 'high', 'urgent'])
  priority?: string;

  @ApiPropertyOptional({
    enum: ['todo', 'in_progress', 'in_review', 'done', 'cancelled'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['todo', 'in_progress', 'in_review', 'done', 'cancelled'])
  status?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  due_date?: string;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  metadata?: Record<string, unknown>;
}

export class AssignTaskDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  profile_id: string;

  @ApiPropertyOptional({ enum: ['assignee', 'reviewer', 'observer'] })
  @IsString()
  @IsOptional()
  @IsIn(['assignee', 'reviewer', 'observer'])
  role?: string;
}

export class DelegateTaskDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  to_profile_id: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  context?: string;
}
