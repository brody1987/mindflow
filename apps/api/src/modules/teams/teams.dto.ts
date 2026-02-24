import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsIn, IsNotEmpty } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty({ example: 'Marketing Team' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: '#3B82F6' })
  @IsString()
  @IsOptional()
  color?: string;
}

export class UpdateTeamDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  color?: string;
}

export class AddTeamMemberDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  profile_id: string;

  @ApiPropertyOptional({ enum: ['leader', 'member'] })
  @IsString()
  @IsOptional()
  @IsIn(['leader', 'member'])
  role?: string;
}
