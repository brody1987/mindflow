import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';
import {
  CreateApprovalDto,
  UpdateApprovalDto,
  CreateApprovalRuleDto,
} from './decisions.dto.js';

@Injectable()
export class DecisionsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get db() {
    return this.supabaseService.admin;
  }

  async listApprovals(organizationId: string, status?: string) {
    let query = this.db
      .from('approvals')
      .select('*, profiles:requested_by(id, full_name, avatar_url)')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    } else {
      query = query.eq('status', 'pending');
    }

    const { data, error } = await query;
    if (error) throw new NotFoundException('Failed to list approvals');
    return data;
  }

  async createApproval(
    organizationId: string,
    userId: string,
    dto: CreateApprovalDto,
  ) {
    const { data, error } = await this.db
      .from('approvals')
      .insert({
        organization_id: organizationId,
        requested_by: userId,
        ...dto,
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to create approval');
    return data;
  }

  async updateApproval(id: string, userId: string, dto: UpdateApprovalDto) {
    const { data, error } = await this.db
      .from('approvals')
      .update({
        status: dto.status,
        decided_by: userId,
        decided_at: new Date().toISOString(),
        decision_comment: dto.comment,
      })
      .eq('id', id)
      .eq('status', 'pending')
      .select()
      .single();

    if (error || !data) {
      throw new NotFoundException(
        'Approval not found or already decided',
      );
    }
    return data;
  }

  async getApprovalHistory(organizationId: string) {
    const { data, error } = await this.db
      .from('approvals')
      .select('*, profiles:requested_by(id, full_name), decided_by_profile:decided_by(id, full_name)')
      .eq('organization_id', organizationId)
      .in('status', ['approved', 'rejected'])
      .order('decided_at', { ascending: false });

    if (error) throw new NotFoundException('Failed to fetch history');
    return data;
  }

  async createApprovalRule(
    organizationId: string,
    dto: CreateApprovalRuleDto,
  ) {
    const { data, error } = await this.db
      .from('approval_rules')
      .insert({
        organization_id: organizationId,
        ...dto,
      })
      .select()
      .single();

    if (error) throw new BadRequestException('Failed to create rule');
    return data;
  }
}
