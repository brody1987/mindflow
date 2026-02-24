import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { DecisionsService } from './decisions.service.js';
import {
  CreateApprovalDto,
  UpdateApprovalDto,
  CreateApprovalRuleDto,
} from './decisions.dto.js';
import {
  CurrentUser,
  OrganizationId,
  Roles,
} from '../../common/decorators/roles.decorator.js';
import { RolesGuard } from '../../common/guards/roles.guard.js';

@ApiTags('Decisions')
@ApiBearerAuth()
@Controller('api/v1')
export class DecisionsController {
  constructor(private readonly decisionsService: DecisionsService) {}

  @Get('approvals')
  @ApiOperation({ summary: 'List pending approvals' })
  @ApiResponse({ status: 200, description: 'List of approvals' })
  @ApiQuery({ name: 'status', required: false })
  async listApprovals(
    @OrganizationId() orgId: string,
    @Query('status') status?: string,
  ) {
    return this.decisionsService.listApprovals(orgId, status);
  }

  @Post('approvals')
  @ApiOperation({ summary: 'Create approval request' })
  @ApiResponse({ status: 201, description: 'Approval created' })
  async createApproval(
    @OrganizationId() orgId: string,
    @CurrentUser() user: { id: string },
    @Body() dto: CreateApprovalDto,
  ) {
    return this.decisionsService.createApproval(orgId, user.id, dto);
  }

  @Patch('approvals/:id')
  @ApiOperation({ summary: 'Approve or reject' })
  @ApiResponse({ status: 200, description: 'Approval updated' })
  async updateApproval(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateApprovalDto,
  ) {
    return this.decisionsService.updateApproval(id, user.id, dto);
  }

  @Get('approvals/history')
  @ApiOperation({ summary: 'Approval history' })
  @ApiResponse({ status: 200, description: 'Approval history' })
  async getApprovalHistory(@OrganizationId() orgId: string) {
    return this.decisionsService.getApprovalHistory(orgId);
  }

  @Post('approval-rules')
  @UseGuards(RolesGuard)
  @Roles('owner', 'admin')
  @ApiOperation({ summary: 'Create auto-approval rule' })
  @ApiResponse({ status: 201, description: 'Rule created' })
  async createApprovalRule(
    @OrganizationId() orgId: string,
    @Body() dto: CreateApprovalRuleDto,
  ) {
    return this.decisionsService.createApprovalRule(orgId, dto);
  }
}
