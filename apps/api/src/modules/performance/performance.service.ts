import { Injectable, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';

@Injectable()
export class PerformanceService {
  constructor(private readonly supabaseService: SupabaseService) {}

  private get db() {
    return this.supabaseService.admin;
  }

  async getMyMetrics(userId: string, periodStart?: string, periodEnd?: string) {
    let query = this.db
      .from('performance_metrics')
      .select('*')
      .eq('profile_id', userId)
      .order('period_start', { ascending: false });

    if (periodStart) {
      query = query.gte('period_start', periodStart);
    }
    if (periodEnd) {
      query = query.lte('period_end', periodEnd);
    }

    const { data, error } = await query;
    if (error) throw new NotFoundException('Failed to fetch metrics');
    return data;
  }

  async getTeamMetrics(teamId: string) {
    const { data: members, error: membersError } = await this.db
      .from('team_members')
      .select('profile_id')
      .eq('team_id', teamId);

    if (membersError || !members) {
      throw new NotFoundException('Team not found');
    }

    const profileIds = members.map((m: { profile_id: string }) => m.profile_id);

    if (profileIds.length === 0) {
      return [];
    }

    const { data, error } = await this.db
      .from('performance_metrics')
      .select('*, profiles(id, full_name, avatar_url)')
      .in('profile_id', profileIds)
      .order('period_start', { ascending: false });

    if (error) throw new NotFoundException('Failed to fetch team metrics');
    return data;
  }

  async getReports(
    organizationId: string,
    userId: string,
  ) {
    const { data, error } = await this.db
      .from('performance_reports')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('profile_id', userId)
      .order('generated_at', { ascending: false });

    if (error) throw new NotFoundException('Failed to fetch reports');
    return data;
  }
}
