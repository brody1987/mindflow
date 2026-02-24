import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional } from 'class-validator';

export class PerformanceQueryDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  period_start?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  period_end?: string;
}
