import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { PerformanceService } from './performance.service.js';
import {
  CurrentUser,
  OrganizationId,
} from '../../common/decorators/roles.decorator.js';

@ApiTags('Performance')
@ApiBearerAuth()
@Controller('api/v1/performance')
export class PerformanceController {
  constructor(private readonly performanceService: PerformanceService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get personal performance metrics' })
  @ApiResponse({ status: 200, description: 'Personal metrics' })
  @ApiQuery({ name: 'period_start', required: false })
  @ApiQuery({ name: 'period_end', required: false })
  async getMyMetrics(
    @CurrentUser() user: { id: string },
    @Query('period_start') periodStart?: string,
    @Query('period_end') periodEnd?: string,
  ) {
    return this.performanceService.getMyMetrics(
      user.id,
      periodStart,
      periodEnd,
    );
  }

  @Get('team/:teamId')
  @ApiOperation({ summary: 'Get team performance metrics' })
  @ApiResponse({ status: 200, description: 'Team metrics' })
  async getTeamMetrics(@Param('teamId') teamId: string) {
    return this.performanceService.getTeamMetrics(teamId);
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get performance reports' })
  @ApiResponse({ status: 200, description: 'Performance reports' })
  async getReports(
    @OrganizationId() orgId: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.performanceService.getReports(orgId, user.id);
  }
}
