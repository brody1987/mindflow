import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';
import { CreateTeamDto, UpdateTeamDto, AddTeamMemberDto } from './teams.dto.js';

@Injectable()
export class TeamsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async findAll(organizationId: string) {
    const { data, error } = await this.supabaseService.admin
      .from('teams')
      .select('*, team_members(count)')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: true });

    if (error) throw new NotFoundException('Failed to list teams');
    return data;
  }

  async findOne(id: string) {
    const { data, error } = await this.supabaseService.admin
      .from('teams')
      .select('*, team_members(*, profiles(id, full_name, email, avatar_url, role))')
      .eq('id', id)
      .single();

    if (error || !data) throw new NotFoundException('Team not found');
    return data;
  }

  async create(organizationId: string, dto: CreateTeamDto) {
    const { data, error } = await this.supabaseService.admin
      .from('teams')
      .insert({
        organization_id: organizationId,
        ...dto,
      })
      .select()
      .single();

    if (error) throw new ConflictException('Failed to create team');
    return data;
  }

  async update(id: string, dto: UpdateTeamDto) {
    const { data, error } = await this.supabaseService.admin
      .from('teams')
      .update(dto)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) throw new NotFoundException('Team not found');
    return data;
  }

  async remove(id: string) {
    const { error } = await this.supabaseService.admin
      .from('teams')
      .delete()
      .eq('id', id);

    if (error) throw new NotFoundException('Team not found');
    return { message: 'Team deleted successfully' };
  }

  async addMember(teamId: string, dto: AddTeamMemberDto) {
    const { data, error } = await this.supabaseService.admin
      .from('team_members')
      .insert({
        team_id: teamId,
        profile_id: dto.profile_id,
        role: dto.role || 'member',
      })
      .select()
      .single();

    if (error) {
      if (error.message.includes('duplicate') || error.message.includes('unique')) {
        throw new ConflictException('User is already a member of this team');
      }
      throw new ConflictException('Failed to add team member');
    }
    return data;
  }

  async removeMember(teamId: string, userId: string) {
    const { error } = await this.supabaseService.admin
      .from('team_members')
      .delete()
      .eq('team_id', teamId)
      .eq('profile_id', userId);

    if (error) throw new NotFoundException('Team member not found');
    return { message: 'Member removed from team' };
  }
}
