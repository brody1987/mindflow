import {
  Controller,
  Get,
  Post,
  Patch,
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
import { TasksService } from './tasks.service.js';
import {
  CreateTaskDto,
  UpdateTaskDto,
  AssignTaskDto,
  DelegateTaskDto,
} from './tasks.dto.js';
import {
  CurrentUser,
  OrganizationId,
} from '../../common/decorators/roles.decorator.js';

@ApiTags('Tasks')
@ApiBearerAuth()
@Controller('api/v1/tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a task' })
  @ApiResponse({ status: 201, description: 'Task created' })
  async create(
    @OrganizationId() orgId: string,
    @CurrentUser() user: { id: string },
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.create(orgId, user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List tasks with filters' })
  @ApiResponse({ status: 200, description: 'List of tasks' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'assigned_to', required: false })
  @ApiQuery({ name: 'stage_id', required: false })
  @ApiQuery({ name: 'priority', required: false })
  async findAll(
    @OrganizationId() orgId: string,
    @Query('status') status?: string,
    @Query('assigned_to') assignedTo?: string,
    @Query('stage_id') stageId?: string,
    @Query('priority') priority?: string,
  ) {
    return this.tasksService.findAll(orgId, {
      status,
      assigned_to: assignedTo,
      stage_id: stageId,
      priority,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task detail' })
  @ApiResponse({ status: 200, description: 'Task details' })
  async findOne(@Param('id') id: string) {
    return this.tasksService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update task' })
  @ApiResponse({ status: 200, description: 'Task updated' })
  async update(@Param('id') id: string, @Body() dto: UpdateTaskDto) {
    return this.tasksService.update(id, dto);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: 'Assign task to user' })
  @ApiResponse({ status: 201, description: 'Task assigned' })
  async assign(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() dto: AssignTaskDto,
  ) {
    return this.tasksService.assign(id, user.id, dto);
  }

  @Post(':id/delegate')
  @ApiOperation({ summary: 'Delegate task to another user' })
  @ApiResponse({ status: 200, description: 'Task delegated' })
  async delegate(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
    @Body() dto: DelegateTaskDto,
  ) {
    return this.tasksService.delegate(id, user.id, dto);
  }
}
