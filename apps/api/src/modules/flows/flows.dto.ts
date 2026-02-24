import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsBoolean,
  IsNumber,
  IsIn,
  IsNotEmpty,
  IsUUID,
  IsObject,
} from 'class-validator';

export class CreateFlowDto {
  @ApiProperty({ example: 'Product Launch Q1' })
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
  category?: string;

  @ApiPropertyOptional({ enum: ['express', 'normal'] })
  @IsString()
  @IsOptional()
  @IsIn(['express', 'normal'])
  speed_mode?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  is_template?: boolean;
}

export class UpdateFlowDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ enum: ['express', 'normal'] })
  @IsString()
  @IsOptional()
  @IsIn(['express', 'normal'])
  speed_mode?: string;

  @ApiPropertyOptional({
    enum: ['draft', 'active', 'paused', 'completed', 'archived'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['draft', 'active', 'paused', 'completed', 'archived'])
  status?: string;
}

export class CreateStageDto {
  @ApiProperty({ example: 'Design Review' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ enum: ['task', 'gate', 'fork', 'join', 'milestone'] })
  @IsString()
  @IsOptional()
  @IsIn(['task', 'gate', 'fork', 'join', 'milestone'])
  stage_type?: string;

  @ApiProperty()
  @IsNumber()
  position_x: number;

  @ApiProperty()
  @IsNumber()
  position_y: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  assignee_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  approver_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  team_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  deliverable?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  due_date?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  duration_days?: number;
}

export class UpdateStageDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  stage_type?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  position_x?: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  position_y?: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  assignee_id?: string | null;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  approver_id?: string | null;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  team_id?: string | null;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  deliverable?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  due_date?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  duration_days?: number;

  @ApiPropertyOptional({
    enum: ['pending', 'in_progress', 'completed', 'skipped', 'blocked'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['pending', 'in_progress', 'completed', 'skipped', 'blocked'])
  status?: string;
}

export class CreateConnectionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  source_stage_id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  target_stage_id: string;

  @ApiPropertyOptional({ enum: ['sequential', 'conditional', 'parallel'] })
  @IsString()
  @IsOptional()
  @IsIn(['sequential', 'conditional', 'parallel'])
  connection_type?: string;

  @ApiPropertyOptional()
  @IsObject()
  @IsOptional()
  condition?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  label?: string;
}
