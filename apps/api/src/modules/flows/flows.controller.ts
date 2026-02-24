import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { FlowsService } from './flows.service.js';
import {
  CreateFlowDto,
  UpdateFlowDto,
  CreateStageDto,
  UpdateStageDto,
  CreateConnectionDto,
} from './flows.dto.js';
import {
  CurrentUser,
  OrganizationId,
} from '../../common/decorators/roles.decorator.js';

@ApiTags('Flows')
@ApiBearerAuth()
@Controller('api/v1/flows')
export class FlowsController {
  constructor(private readonly flowsService: FlowsService) {}

  @Get()
  @ApiOperation({ summary: 'List flows with optional filters' })
  @ApiResponse({ status: 200, description: 'List of flows' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'created_by', required: false })
  @ApiQuery({ name: 'template', required: false, type: Boolean })
  async findAll(
    @OrganizationId() orgId: string,
    @Query('status') status?: string,
    @Query('created_by') createdBy?: string,
    @Query('template') template?: string,
  ) {
    return this.flowsService.findAll(orgId, {
      status,
      created_by: createdBy,
      is_template: template !== undefined ? template === 'true' : undefined,
    });
  }

  @Post()
  @ApiOperation({ summary: 'Create a new flow' })
  @ApiResponse({ status: 201, description: 'Flow created' })
  async create(
    @OrganizationId() orgId: string,
    @CurrentUser() user: { id: string },
    @Body() dto: CreateFlowDto,
  ) {
    return this.flowsService.create(orgId, user.id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get flow with stages' })
  @ApiResponse({ status: 200, description: 'Flow details with stages' })
  async findOne(@Param('id') id: string) {
    return this.flowsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update flow' })
  @ApiResponse({ status: 200, description: 'Flow updated' })
  async update(@Param('id') id: string, @Body() dto: UpdateFlowDto) {
    return this.flowsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete flow (soft delete)' })
  @ApiResponse({ status: 200, description: 'Flow archived' })
  async remove(@Param('id') id: string) {
    return this.flowsService.remove(id);
  }

  @Post(':id/stages')
  @ApiOperation({ summary: 'Add stage to flow' })
  @ApiResponse({ status: 201, description: 'Stage created' })
  async addStage(@Param('id') id: string, @Body() dto: CreateStageDto) {
    return this.flowsService.addStage(id, dto);
  }

  @Patch(':id/stages/:stageId')
  @ApiOperation({ summary: 'Update stage' })
  @ApiResponse({ status: 200, description: 'Stage updated' })
  async updateStage(
    @Param('id') id: string,
    @Param('stageId') stageId: string,
    @Body() dto: UpdateStageDto,
  ) {
    return this.flowsService.updateStage(id, stageId, dto);
  }

  @Post(':id/stages/:stageId/connections')
  @ApiOperation({ summary: 'Connect stages' })
  @ApiResponse({ status: 201, description: 'Connection created' })
  async connectStages(
    @Param('id') id: string,
    @Body() dto: CreateConnectionDto,
  ) {
    return this.flowsService.connectStages(id, dto);
  }

  @Post(':id/duplicate')
  @ApiOperation({ summary: 'Duplicate flow' })
  @ApiResponse({ status: 201, description: 'Flow duplicated' })
  async duplicate(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.flowsService.duplicate(id, user.id);
  }
}
