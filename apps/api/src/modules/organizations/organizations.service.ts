import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { SupabaseService } from '../../config/supabase.config.js';
import { UpdateOrganizationDto, InviteMemberDto } from './organizations.dto.js';

@Injectable()
export class OrganizationsService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async findOne(id: string) {
    const { data, error } = await this.supabaseService.admin
      .from('organizations')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new NotFoundException('Organization not found');
    }

    return data;
  }

  async update(id: string, dto: UpdateOrganizationDto) {
    const { data, error } = await this.supabaseService.admin
      .from('organizations')
      .update(dto)
      .eq('id', id)
      .select()
      .single();

    if (error || !data) {
      throw new NotFoundException('Organization not found');
    }

    return data;
  }

  async listMembers(organizationId: string) {
    const { data, error } = await this.supabaseService.admin
      .from('profiles')
      .select('*')
      .eq('organization_id', organizationId)
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) {
      throw new NotFoundException('Organization not found');
    }

    return data;
  }

  async inviteMember(
    organizationId: string,
    dto: InviteMemberDto,
    invitedBy: string,
  ) {
    const { data: existing } = await this.supabaseService.admin
      .from('invitations')
      .select('id')
      .eq('organization_id', organizationId)
      .eq('email', dto.email)
      .eq('status', 'pending')
      .single();

    if (existing) {
      throw new ConflictException('Invitation already sent to this email');
    }

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000,
    ).toISOString();

    const { data, error } = await this.supabaseService.admin
      .from('invitations')
      .insert({
        organization_id: organizationId,
        email: dto.email,
        role: dto.role || 'member',
        invited_by: invitedBy,
        token,
        status: 'pending',
        expires_at: expiresAt,
      })
      .select()
      .single();

    if (error) {
      throw new ConflictException('Failed to create invitation');
    }

    return data;
  }

  async removeMember(organizationId: string, userId: string) {
    const { data: profile } = await this.supabaseService.admin
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .eq('organization_id', organizationId)
      .single();

    if (!profile) {
      throw new NotFoundException('Member not found');
    }

    if (profile.role === 'owner') {
      throw new ForbiddenException('Cannot remove the organization owner');
    }

    const { error } = await this.supabaseService.admin
      .from('profiles')
      .update({ is_active: false })
      .eq('id', userId)
      .eq('organization_id', organizationId);

    if (error) {
      throw new NotFoundException('Failed to remove member');
    }

    return { message: 'Member removed successfully' };
  }
}
