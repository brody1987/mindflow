import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsIn,
  IsNotEmpty,
  IsArray,
} from 'class-validator';

export class SendMessageDto {
  @ApiProperty({ example: 'Let us finalize the design by Friday' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ enum: ['text', 'system', 'ai_summary'] })
  @IsString()
  @IsOptional()
  @IsIn(['text', 'system', 'ai_summary'])
  message_type?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  parent_id?: string;

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  mentions?: Array<{ type: string; id: string }>;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  response_deadline?: string;
}

export class PinMessageDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  summary?: string;

  @ApiPropertyOptional({ enum: ['decision', 'action_item', 'reference'] })
  @IsString()
  @IsOptional()
  @IsIn(['decision', 'action_item', 'reference'])
  pin_type?: string;
}
