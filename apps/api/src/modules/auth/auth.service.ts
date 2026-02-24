import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { SupabaseService } from '../../config/supabase.config.js';
import { SignupDto, LoginDto } from './auth.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly supabaseService: SupabaseService) {}

  async signup(dto: SignupDto) {
    const supabase = this.supabaseService.admin;

    const { data: authData, error: authError } =
      await supabase.auth.admin.createUser({
        email: dto.email,
        password: dto.password,
        email_confirm: true,
      });

    if (authError) {
      if (authError.message.includes('already')) {
        throw new ConflictException('User with this email already exists');
      }
      throw new InternalServerErrorException(authError.message);
    }

    const userId = authData.user.id;

    const slug = dto.organization_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .substring(0, 100);

    const uniqueSlug = `${slug}-${Date.now().toString(36)}`;

    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .insert({
        name: dto.organization_name,
        slug: uniqueSlug,
        plan: 'free',
        max_members: 5,
      })
      .select()
      .single();

    if (orgError) {
      await supabase.auth.admin.deleteUser(userId);
      throw new InternalServerErrorException('Failed to create organization');
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        organization_id: org.id,
        email: dto.email,
        full_name: dto.full_name,
        role: 'owner',
      })
      .select()
      .single();

    if (profileError) {
      await supabase.from('organizations').delete().eq('id', org.id);
      await supabase.auth.admin.deleteUser(userId);
      throw new InternalServerErrorException('Failed to create profile');
    }

    const { data: session, error: signInError } =
      await supabase.auth.signInWithPassword({
        email: dto.email,
        password: dto.password,
      });

    if (signInError || !session.session) {
      throw new InternalServerErrorException('Account created but login failed');
    }

    return {
      access_token: session.session.access_token,
      refresh_token: session.session.refresh_token,
      user: profile,
    };
  }

  async login(dto: LoginDto) {
    const supabase = this.supabaseService.admin;

    const { data, error } = await supabase.auth.signInWithPassword({
      email: dto.email,
      password: dto.password,
    });

    if (error || !data.session) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .single();

    return {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: profile,
    };
  }

  async logout(token: string) {
    const supabase = this.supabaseService.admin;
    await supabase.auth.admin.signOut(token);
    return { message: 'Logged out successfully' };
  }

  async getMe(userId: string) {
    const supabase = this.supabaseService.admin;

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*, organizations(*)')
      .eq('id', userId)
      .single();

    if (error || !profile) {
      throw new UnauthorizedException('Profile not found');
    }

    return profile;
  }

  async refresh(refreshToken: string) {
    const supabase = this.supabaseService.admin;

    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (error || !data.session) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    return {
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
    };
  }
}
