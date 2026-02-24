import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsIn,
  IsNotEmpty,
  IsObject,
  IsNumber,
  IsBoolean,
} from 'class-validator';

export class CreateApprovalDto {
  @ApiProperty({ example: 'Budget approval for Q1 campaign' })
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
  approval_line_id?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  stage_id: string;
}

export class UpdateApprovalDto {
  @ApiProperty({ enum: ['approved', 'rejected'] })
  @IsString()
  @IsIn(['approved', 'rejected'])
  status: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  comment?: string;
}

export class CreateApprovalRuleDto {
  @ApiProperty({ example: 'Auto-approve under 500K' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsObject()
  condition: Record<string, unknown>;

  @ApiProperty({ enum: ['auto_approve', 'skip_step', 'escalate'] })
  @IsString()
  @IsIn(['auto_approve', 'skip_step', 'escalate'])
  action: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  approval_line_id?: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  priority?: number;
}
