import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';
import {
  CreateFlowDto,
  UpdateFlowDto,
  CreateStageDto,
  UpdateStageDto,
  CreateConnectionDto,
} from './flows.dto.js';

@Injectable()
export class FlowsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get db() {
    return this.supabaseService.admin;
  }

  async findAll(
    organizationId: string,
    filters?: { status?: string; created_by?: string; is_template?: boolean },
  ) {
    let query = this.db
      .from('flows')
      .select('*, stages(count)')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.created_by) {
      query = query.eq('created_by', filters.created_by);
    }
    if (filters?.is_template !== undefined) {
      query = query.eq('is_template', filters.is_template);
    }

    const { data, error } = await query;
    if (error) throw new NotFoundException('Failed to list flows');
    return data;
  }

  async findOne(id: string) {
    const { data, error } = await this.db
      .from('flows')
      .select('*, stages(*, stage_connections:stage_connections!source_stage_id(*))')
      .eq('id', id)
      .single();

    if (error || !data) throw new NotFoundException('Flow not found');
    return data;
  }

  async create(organizationId: string, userId: string, dto: CreateFlowDto) {
    const { data, error } = await this.db
      .from('flows')
      .insert({
        organization_id: organizationId,
        created_by: userId,
        ...dto,
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to create flow');
    return data;
  }

  async update(id: string, dto: UpdateFlowDto) {
    const { data, error } = await this.db
      .from('flows')
      .update(dto)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Flow not found');
    return data;
  }

  async remove(id: string) {
    const { error } = await this.db
      .from('flows')
      .update({ status: 'archived' })
      .eq('id', id);

    if (error) throw new NotFoundException('Flow not found');
    return { message: 'Flow archived successfully' };
  }

  async addStage(flowId: string, dto: CreateStageDto) {
    const { data, error } = await this.db
      .from('stages')
      .insert({
        flow_id: flowId,
        ...dto,
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to create stage');
    return data;
  }

  async updateStage(flowId: string, stageId: string, dto: UpdateStageDto) {
    const { data, error } = await this.db
      .from('stages')
      .update(dto)
      .eq('id', stageId)
      .eq('flow_id', flowId)
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Stage not found');
    return data;
  }

  async connectStages(flowId: string, dto: CreateConnectionDto) {
    const { data, error } = await this.db
      .from('stage_connections')
      .insert({
        flow_id: flowId,
        ...dto,
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to create connection');
    return data;
  }

  async duplicate(id: string, userId: string) {
    const original = await this.findOne(id);

    const { data: newFlow, error: flowError } = await this.db
      .from('flows')
      .insert({
        organization_id: original.organization_id,
        title: `${original.title} (Copy)`,
        description: original.description,
        category: original.category,
        speed_mode: original.speed_mode,
        created_by: userId,
        template_id: original.is_template ? original.id : original.template_id,
        status: 'draft',
      })
      .select()
      .single();

    if (flowError || !newFlow) throw new BadRequestException('Failed to duplicate flow');

    if (original.stages && original.stages.length > 0) {
      const stageIdMap = new Map<string, string>();

      for (const stage of original.stages) {
        const { data: newStage } = await this.db
          .from('stages')
          .insert({
            flow_id: newFlow.id,
            title: stage.title,
            description: stage.description,
            stage_type: stage.stage_type,
            position_x: stage.position_x,
            position_y: stage.position_y,
            deliverable: stage.deliverable,
            duration_days: stage.duration_days,
            sort_order: stage.sort_order,
          })
          .select()
          .single();

        if (newStage) {
          stageIdMap.set(stage.id, newStage.id);
        }
      }

      const { data: connections } = await this.db
        .from('stage_connections')
        .select('*')
        .eq('flow_id', id);

      if (connections) {
        for (const conn of connections) {
          const newSource = stageIdMap.get(conn.source_stage_id);
          const newTarget = stageIdMap.get(conn.target_stage_id);
          if (newSource && newTarget) {
            await this.db.from('stage_connections').insert({
              flow_id: newFlow.id,
              source_stage_id: newSource,
              target_stage_id: newTarget,
              connection_type: conn.connection_type,
              condition: conn.condition,
              label: conn.label,
            });
          }
        }
      }
    }

    return this.findOne(newFlow.id);
  }
}
