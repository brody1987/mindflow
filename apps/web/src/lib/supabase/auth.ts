import { createClient } from './client';
import type { Tables } from './database.types';

export type ProfileWithOrg = Tables<'profiles'> & {
  organization: Tables<'organizations'> | null;
};

export async function signUp(
  email: string,
  password: string,
  fullName: string,
  orgName: string,
) {
  const supabase = createClient();

  // 1. Sign up with Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        organization_name: orgName,
      },
    },
  });

  if (authError) throw authError;
  if (!authData.user) throw new Error('회원가입에 실패했습니다.');

  // 2. Create organization
  const slug = orgName
    .toLowerCase()
    .replace(/[^a-z0-9가-힣]+/g, '-')
    .replace(/^-|-$/g, '');

  const { data: org, error: orgError } = await supabase
    .from('organizations')
    .insert({
      name: orgName,
      slug: `${slug}-${Date.now().toString(36)}`,
    })
    .select()
    .single();

  if (orgError) throw orgError;

  // 3. Create profile linked to user and org
  const { error: profileError } = await supabase.from('profiles').insert({
    id: authData.user.id,
    organization_id: org.id,
    email,
    full_name: fullName,
    role: 'owner',
  });

  if (profileError) throw profileError;

  return { user: authData.user, session: authData.session, organization: org };
}

export async function signIn(email: string, password: string) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  return data;
}

export async function signOut() {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function resetPassword(email: string) {
  const supabase = createClient();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
  });

  if (error) throw error;
}

export async function getSession() {
  const supabase = createClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getUser(): Promise<ProfileWithOrg | null> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*, organization:organizations(*)')
    .eq('id', user.id)
    .single();

  return (profile as ProfileWithOrg) ?? null;
}
