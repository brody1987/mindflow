'use client';

import { create } from 'zustand';
import type { User } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

export interface UserProfile {
  id: string;
  organization_id: string | null;
  email: string;
  full_name: string;
  display_name: string | null;
  avatar_url: string | null;
  role: 'owner' | 'admin' | 'manager' | 'member';
  job_title: string | null;
  phone: string | null;
  is_active: boolean;
  last_seen_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserOrganization {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  plan: 'free' | 'starter' | 'growth' | 'scale';
  max_members: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  settings: any;
  created_at: string;
  updated_at: string;
}

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  organization: UserOrganization | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setProfile: (profile: UserProfile | null) => void;
  setOrganization: (organization: UserOrganization | null) => void;
  setLoading: (loading: boolean) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  initialize: () => () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  organization: null,
  isLoading: true,

  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  setOrganization: (organization) => set({ organization }),
  setLoading: (isLoading) => set({ isLoading }),

  login: async (email: string, password: string) => {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    set({ user: data.user });
  },

  logout: async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    set({ user: null, profile: null, organization: null });
  },

  refreshSession: async () => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    set({ user });

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      set({ profile });

      if (profile?.organization_id) {
        const { data: organization } = await supabase
          .from('organizations')
          .select('*')
          .eq('id', profile.organization_id)
          .single();

        set({ organization });
      }
    }

    set({ isLoading: false });
  },

  initialize: () => {
    const supabase = createClient();

    get().refreshSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      set({ user: session?.user ?? null });
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        set({ profile });

        if (profile?.organization_id) {
          const { data: organization } = await supabase
            .from('organizations')
            .select('*')
            .eq('id', profile.organization_id)
            .single();
          set({ organization });
        }
      } else {
        set({ profile: null, organization: null });
      }
      set({ isLoading: false });
    });

    return () => subscription.unsubscribe();
  },
}));
