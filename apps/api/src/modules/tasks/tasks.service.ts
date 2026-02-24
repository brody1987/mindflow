import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';
import {
  CreateTaskDto,
  UpdateTaskDto,
  AssignTaskDto,
  DelegateTaskDto,
} from './tasks.dto.js';

@Injectable()
export class TasksService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get db() {
    return this.supabaseService.admin;
  }

  async findAll(
    organizationId: string,
    filters?: {
      status?: string;
      assigned_to?: string;
      stage_id?: string;
      priority?: string;
    },
  ) {
    let query = this.db
      .from('tasks')
      .select('*, task_assignments(*, profiles(id, full_name, email, avatar_url))')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.stage_id) {
      query = query.eq('stage_id', filters.stage_id);
    }
    if (filters?.priority) {
      query = query.eq('priority', filters.priority);
    }

    const { data, error } = await query;
    if (error) throw new NotFoundException('Failed to list tasks');

    if (filters?.assigned_to) {
      return (data ?? []).filter((task: { task_assignments?: Array<{ profile_id: string }> }) =>
        task.task_assignments?.some(
          (a: { profile_id: string }) => a.profile_id === filters.assigned_to,
        ),
      );
    }

    return data;
  }

  async findOne(id: string) {
    const { data, error } = await this.db
      .from('tasks')
      .select('*, task_assignments(*, profiles(id, full_name, email, avatar_url)), stages(id, title, flow_id)')
      .eq('id', id)
      .single();

    if (error || !data) throw new NotFoundException('Task not found');
    return data;
  }

  async create(organizationId: string, userId: string, dto: CreateTaskDto) {
    const { data, error } = await this.db
      .from('tasks')
      .insert({
        organization_id: organizationId,
        created_by: userId,
        ...dto,
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to create task');
    return data;
  }

  async update(id: string, dto: UpdateTaskDto) {
    const updateData: Record<string, unknown> = { ...dto };

    if (dto.status === 'done') {
      updateData.completed_at = new Date().toISOString();
    }

    const { data, error } = await this.db
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Task not found');
    return data;
  }

  async assign(taskId: string, userId: string, dto: AssignTaskDto) {
    const { data, error } = await this.db
      .from('task_assignments')
      .insert({
        task_id: taskId,
        profile_id: dto.profile_id,
        assigned_by: userId,
        role: dto.role || 'assignee',
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to assign task');
    return data;
  }

  async delegate(
    taskId: string,
    userId: string,
    dto: DelegateTaskDto,
  ) {
    await this.db
      .from('task_assignments')
      .delete()
      .eq('task_id', taskId)
      .eq('role', 'assignee');

    const { data, error } = await this.db
      .from('task_assignments')
      .insert({
        task_id: taskId,
        profile_id: dto.to_profile_id,
        assigned_by: userId,
        role: 'assignee',
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to delegate task');

    if (dto.context) {
      await this.db
        .from('tasks')
        .update({
          metadata: { delegation_context: dto.context, delegated_by: userId },
        })
        .eq('id', taskId);
    }

    return data;
  }
}
