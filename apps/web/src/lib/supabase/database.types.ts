// ============================================================
// FlowMind Database Types for Supabase
// Generated-style types matching the PostgreSQL schema
// ============================================================

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          logo_url: string | null;
          plan: Database['public']['Enums']['org_plan'];
          max_members: number;
          settings: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          logo_url?: string | null;
          plan?: Database['public']['Enums']['org_plan'];
          max_members?: number;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          logo_url?: string | null;
          plan?: Database['public']['Enums']['org_plan'];
          max_members?: number;
          settings?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          organization_id: string | null;
          email: string;
          full_name: string;
          display_name: string | null;
          avatar_url: string | null;
          role: Database['public']['Enums']['org_role'];
          job_title: string | null;
          phone: string | null;
          is_active: boolean;
          last_seen_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          organization_id?: string | null;
          email: string;
          full_name: string;
          display_name?: string | null;
          avatar_url?: string | null;
          role?: Database['public']['Enums']['org_role'];
          job_title?: string | null;
          phone?: string | null;
          is_active?: boolean;
          last_seen_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          email?: string;
          full_name?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          role?: Database['public']['Enums']['org_role'];
          job_title?: string | null;
          phone?: string | null;
          is_active?: boolean;
          last_seen_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'profiles_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
        ];
      };
      teams: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          description: string | null;
          color: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          description?: string | null;
          color?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          description?: string | null;
          color?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'teams_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
        ];
      };
      team_members: {
        Row: {
          id: string;
          team_id: string;
          profile_id: string;
          role: Database['public']['Enums']['team_role'];
          joined_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          profile_id: string;
          role?: Database['public']['Enums']['team_role'];
          joined_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          profile_id?: string;
          role?: Database['public']['Enums']['team_role'];
          joined_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'team_members_team_id_fkey';
            columns: ['team_id'];
            isOneToOne: false;
            referencedRelation: 'teams';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'team_members_profile_id_fkey';
            columns: ['profile_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      invitations: {
        Row: {
          id: string;
          organization_id: string;
          email: string;
          role: Database['public']['Enums']['org_role'];
          invited_by: string | null;
          token: string;
          status: Database['public']['Enums']['invitation_status'];
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          email: string;
          role?: Database['public']['Enums']['org_role'];
          invited_by?: string | null;
          token: string;
          status?: Database['public']['Enums']['invitation_status'];
          expires_at: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          email?: string;
          role?: Database['public']['Enums']['org_role'];
          invited_by?: string | null;
          token?: string;
          status?: Database['public']['Enums']['invitation_status'];
          expires_at?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'invitations_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'invitations_invited_by_fkey';
            columns: ['invited_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      flows: {
        Row: {
          id: string;
          organization_id: string;
          title: string;
          description: string | null;
          created_by: string | null;
          template_id: string | null;
          category: string | null;
          speed_mode: Database['public']['Enums']['speed_mode'];
          status: Database['public']['Enums']['flow_status'];
          is_template: boolean;
          current_version: number;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          title: string;
          description?: string | null;
          created_by?: string | null;
          template_id?: string | null;
          category?: string | null;
          speed_mode?: Database['public']['Enums']['speed_mode'];
          status?: Database['public']['Enums']['flow_status'];
          is_template?: boolean;
          current_version?: number;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          title?: string;
          description?: string | null;
          created_by?: string | null;
          template_id?: string | null;
          category?: string | null;
          speed_mode?: Database['public']['Enums']['speed_mode'];
          status?: Database['public']['Enums']['flow_status'];
          is_template?: boolean;
          current_version?: number;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'flows_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'flows_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'flows_template_id_fkey';
            columns: ['template_id'];
            isOneToOne: false;
            referencedRelation: 'flows';
            referencedColumns: ['id'];
          },
        ];
      };
      flow_versions: {
        Row: {
          id: string;
          flow_id: string;
          version_number: number;
          snapshot: Json;
          change_summary: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          flow_id: string;
          version_number: number;
          snapshot: Json;
          change_summary?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          flow_id?: string;
          version_number?: number;
          snapshot?: Json;
          change_summary?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'flow_versions_flow_id_fkey';
            columns: ['flow_id'];
            isOneToOne: false;
            referencedRelation: 'flows';
            referencedColumns: ['id'];
          },
        ];
      };
      stages: {
        Row: {
          id: string;
          flow_id: string;
          title: string;
          description: string | null;
          stage_type: Database['public']['Enums']['stage_type'];
          position_x: number;
          position_y: number;
          assignee_id: string | null;
          approver_id: string | null;
          team_id: string | null;
          deliverable: string | null;
          due_date: string | null;
          duration_days: number | null;
          sort_order: number;
          status: Database['public']['Enums']['stage_status'];
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          flow_id: string;
          title: string;
          description?: string | null;
          stage_type?: Database['public']['Enums']['stage_type'];
          position_x?: number;
          position_y?: number;
          assignee_id?: string | null;
          approver_id?: string | null;
          team_id?: string | null;
          deliverable?: string | null;
          due_date?: string | null;
          duration_days?: number | null;
          sort_order?: number;
          status?: Database['public']['Enums']['stage_status'];
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          flow_id?: string;
          title?: string;
          description?: string | null;
          stage_type?: Database['public']['Enums']['stage_type'];
          position_x?: number;
          position_y?: number;
          assignee_id?: string | null;
          approver_id?: string | null;
          team_id?: string | null;
          deliverable?: string | null;
          due_date?: string | null;
          duration_days?: number | null;
          sort_order?: number;
          status?: Database['public']['Enums']['stage_status'];
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'stages_flow_id_fkey';
            columns: ['flow_id'];
            isOneToOne: false;
            referencedRelation: 'flows';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stages_assignee_id_fkey';
            columns: ['assignee_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stages_approver_id_fkey';
            columns: ['approver_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stages_team_id_fkey';
            columns: ['team_id'];
            isOneToOne: false;
            referencedRelation: 'teams';
            referencedColumns: ['id'];
          },
        ];
      };
      stage_connections: {
        Row: {
          id: string;
          flow_id: string;
          source_stage_id: string;
          target_stage_id: string;
          connection_type: Database['public']['Enums']['connection_type'];
          condition: Json | null;
          label: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          flow_id: string;
          source_stage_id: string;
          target_stage_id: string;
          connection_type?: Database['public']['Enums']['connection_type'];
          condition?: Json | null;
          label?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          flow_id?: string;
          source_stage_id?: string;
          target_stage_id?: string;
          connection_type?: Database['public']['Enums']['connection_type'];
          condition?: Json | null;
          label?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'stage_connections_flow_id_fkey';
            columns: ['flow_id'];
            isOneToOne: false;
            referencedRelation: 'flows';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stage_connections_source_stage_id_fkey';
            columns: ['source_stage_id'];
            isOneToOne: false;
            referencedRelation: 'stages';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'stage_connections_target_stage_id_fkey';
            columns: ['target_stage_id'];
            isOneToOne: false;
            referencedRelation: 'stages';
            referencedColumns: ['id'];
          },
        ];
      };
      tasks: {
        Row: {
          id: string;
          stage_id: string | null;
          flow_id: string | null;
          organization_id: string;
          title: string;
          description: string | null;
          priority: Database['public']['Enums']['task_priority'];
          status: Database['public']['Enums']['task_status'];
          created_by: string | null;
          due_date: string | null;
          completed_at: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          stage_id?: string | null;
          flow_id?: string | null;
          organization_id: string;
          title: string;
          description?: string | null;
          priority?: Database['public']['Enums']['task_priority'];
          status?: Database['public']['Enums']['task_status'];
          created_by?: string | null;
          due_date?: string | null;
          completed_at?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          stage_id?: string | null;
          flow_id?: string | null;
          organization_id?: string;
          title?: string;
          description?: string | null;
          priority?: Database['public']['Enums']['task_priority'];
          status?: Database['public']['Enums']['task_status'];
          created_by?: string | null;
          due_date?: string | null;
          completed_at?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'tasks_stage_id_fkey';
            columns: ['stage_id'];
            isOneToOne: false;
            referencedRelation: 'stages';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tasks_flow_id_fkey';
            columns: ['flow_id'];
            isOneToOne: false;
            referencedRelation: 'flows';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'tasks_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
        ];
      };
      task_assignments: {
        Row: {
          id: string;
          task_id: string;
          profile_id: string;
          assigned_by: string | null;
          role: Database['public']['Enums']['assignment_role'];
          assigned_at: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          profile_id: string;
          assigned_by?: string | null;
          role?: Database['public']['Enums']['assignment_role'];
          assigned_at?: string;
        };
        Update: {
          id?: string;
          task_id?: string;
          profile_id?: string;
          assigned_by?: string | null;
          role?: Database['public']['Enums']['assignment_role'];
          assigned_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'task_assignments_task_id_fkey';
            columns: ['task_id'];
            isOneToOne: false;
            referencedRelation: 'tasks';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'task_assignments_profile_id_fkey';
            columns: ['profile_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      message_threads: {
        Row: {
          id: string;
          organization_id: string;
          thread_type: Database['public']['Enums']['thread_type'];
          reference_id: string | null;
          title: string | null;
          created_by: string | null;
          is_archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          thread_type: Database['public']['Enums']['thread_type'];
          reference_id?: string | null;
          title?: string | null;
          created_by?: string | null;
          is_archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          thread_type?: Database['public']['Enums']['thread_type'];
          reference_id?: string | null;
          title?: string | null;
          created_by?: string | null;
          is_archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'message_threads_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
        ];
      };
      messages: {
        Row: {
          id: string;
          thread_id: string;
          sender_id: string | null;
          content: string;
          message_type: Database['public']['Enums']['message_type'];
          parent_id: string | null;
          mentions: Json;
          is_edited: boolean;
          read_by: Json;
          response_deadline: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          thread_id: string;
          sender_id?: string | null;
          content: string;
          message_type?: Database['public']['Enums']['message_type'];
          parent_id?: string | null;
          mentions?: Json;
          is_edited?: boolean;
          read_by?: Json;
          response_deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          thread_id?: string;
          sender_id?: string | null;
          content?: string;
          message_type?: Database['public']['Enums']['message_type'];
          parent_id?: string | null;
          mentions?: Json;
          is_edited?: boolean;
          read_by?: Json;
          response_deadline?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'messages_thread_id_fkey';
            columns: ['thread_id'];
            isOneToOne: false;
            referencedRelation: 'message_threads';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'messages_sender_id_fkey';
            columns: ['sender_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'messages_parent_id_fkey';
            columns: ['parent_id'];
            isOneToOne: false;
            referencedRelation: 'messages';
            referencedColumns: ['id'];
          },
        ];
      };
      decision_pins: {
        Row: {
          id: string;
          message_id: string;
          thread_id: string;
          pinned_by: string | null;
          summary: string | null;
          pin_type: Database['public']['Enums']['pin_type'];
          created_at: string;
        };
        Insert: {
          id?: string;
          message_id: string;
          thread_id: string;
          pinned_by?: string | null;
          summary?: string | null;
          pin_type?: Database['public']['Enums']['pin_type'];
          created_at?: string;
        };
        Update: {
          id?: string;
          message_id?: string;
          thread_id?: string;
          pinned_by?: string | null;
          summary?: string | null;
          pin_type?: Database['public']['Enums']['pin_type'];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'decision_pins_message_id_fkey';
            columns: ['message_id'];
            isOneToOne: false;
            referencedRelation: 'messages';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'decision_pins_thread_id_fkey';
            columns: ['thread_id'];
            isOneToOne: false;
            referencedRelation: 'message_threads';
            referencedColumns: ['id'];
          },
        ];
      };
      file_attachments: {
        Row: {
          id: string;
          organization_id: string;
          message_id: string | null;
          task_id: string | null;
          uploaded_by: string | null;
          file_name: string;
          file_size: number;
          mime_type: string;
          storage_path: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          message_id?: string | null;
          task_id?: string | null;
          uploaded_by?: string | null;
          file_name: string;
          file_size: number;
          mime_type: string;
          storage_path: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          message_id?: string | null;
          task_id?: string | null;
          uploaded_by?: string | null;
          file_name?: string;
          file_size?: number;
          mime_type?: string;
          storage_path?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'file_attachments_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'file_attachments_message_id_fkey';
            columns: ['message_id'];
            isOneToOne: false;
            referencedRelation: 'messages';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'file_attachments_task_id_fkey';
            columns: ['task_id'];
            isOneToOne: false;
            referencedRelation: 'tasks';
            referencedColumns: ['id'];
          },
        ];
      };
      performance_metrics: {
        Row: {
          id: string;
          organization_id: string;
          profile_id: string;
          period_start: string;
          period_end: string;
          metric_type: Database['public']['Enums']['metric_type'];
          value: number;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          profile_id: string;
          period_start: string;
          period_end: string;
          metric_type: Database['public']['Enums']['metric_type'];
          value: number;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          profile_id?: string;
          period_start?: string;
          period_end?: string;
          metric_type?: Database['public']['Enums']['metric_type'];
          value?: number;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'performance_metrics_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'performance_metrics_profile_id_fkey';
            columns: ['profile_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      performance_reports: {
        Row: {
          id: string;
          organization_id: string;
          profile_id: string;
          report_type: Database['public']['Enums']['report_type'];
          period_start: string;
          period_end: string;
          data: Json;
          is_anonymized: boolean;
          generated_at: string;
          viewed_at: string | null;
        };
        Insert: {
          id?: string;
          organization_id: string;
          profile_id: string;
          report_type: Database['public']['Enums']['report_type'];
          period_start: string;
          period_end: string;
          data: Json;
          is_anonymized?: boolean;
          generated_at?: string;
          viewed_at?: string | null;
        };
        Update: {
          id?: string;
          organization_id?: string;
          profile_id?: string;
          report_type?: Database['public']['Enums']['report_type'];
          period_start?: string;
          period_end?: string;
          data?: Json;
          is_anonymized?: boolean;
          generated_at?: string;
          viewed_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'performance_reports_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'performance_reports_profile_id_fkey';
            columns: ['profile_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      approval_lines: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          description: string | null;
          steps: Json;
          is_default: boolean;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          description?: string | null;
          steps: Json;
          is_default?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          description?: string | null;
          steps?: Json;
          is_default?: boolean;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'approval_lines_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
        ];
      };
      approvals: {
        Row: {
          id: string;
          organization_id: string;
          approval_line_id: string | null;
          stage_id: string | null;
          requested_by: string | null;
          current_step: number;
          status: Database['public']['Enums']['approval_status'];
          title: string;
          description: string | null;
          decided_at: string | null;
          decided_by: string | null;
          decision_comment: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          approval_line_id?: string | null;
          stage_id?: string | null;
          requested_by?: string | null;
          current_step?: number;
          status?: Database['public']['Enums']['approval_status'];
          title: string;
          description?: string | null;
          decided_at?: string | null;
          decided_by?: string | null;
          decision_comment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          approval_line_id?: string | null;
          stage_id?: string | null;
          requested_by?: string | null;
          current_step?: number;
          status?: Database['public']['Enums']['approval_status'];
          title?: string;
          description?: string | null;
          decided_at?: string | null;
          decided_by?: string | null;
          decision_comment?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'approvals_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'approvals_approval_line_id_fkey';
            columns: ['approval_line_id'];
            isOneToOne: false;
            referencedRelation: 'approval_lines';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'approvals_stage_id_fkey';
            columns: ['stage_id'];
            isOneToOne: false;
            referencedRelation: 'stages';
            referencedColumns: ['id'];
          },
        ];
      };
      approval_rules: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          condition: Json;
          action: Database['public']['Enums']['approval_rule_action'];
          approval_line_id: string | null;
          priority: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          condition: Json;
          action: Database['public']['Enums']['approval_rule_action'];
          approval_line_id?: string | null;
          priority?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          condition?: Json;
          action?: Database['public']['Enums']['approval_rule_action'];
          approval_line_id?: string | null;
          priority?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'approval_rules_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'approval_rules_approval_line_id_fkey';
            columns: ['approval_line_id'];
            isOneToOne: false;
            referencedRelation: 'approval_lines';
            referencedColumns: ['id'];
          },
        ];
      };
      escalations: {
        Row: {
          id: string;
          approval_id: string;
          from_profile_id: string | null;
          to_profile_id: string | null;
          reason: Database['public']['Enums']['escalation_reason'];
          timeout_hours: number | null;
          escalated_at: string;
        };
        Insert: {
          id?: string;
          approval_id: string;
          from_profile_id?: string | null;
          to_profile_id?: string | null;
          reason: Database['public']['Enums']['escalation_reason'];
          timeout_hours?: number | null;
          escalated_at?: string;
        };
        Update: {
          id?: string;
          approval_id?: string;
          from_profile_id?: string | null;
          to_profile_id?: string | null;
          reason?: Database['public']['Enums']['escalation_reason'];
          timeout_hours?: number | null;
          escalated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'escalations_approval_id_fkey';
            columns: ['approval_id'];
            isOneToOne: false;
            referencedRelation: 'approvals';
            referencedColumns: ['id'];
          },
        ];
      };
      notifications: {
        Row: {
          id: string;
          organization_id: string;
          recipient_id: string;
          type: string;
          title: string;
          body: string | null;
          reference_type: string | null;
          reference_id: string | null;
          is_read: boolean;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          recipient_id: string;
          type: string;
          title: string;
          body?: string | null;
          reference_type?: string | null;
          reference_id?: string | null;
          is_read?: boolean;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          recipient_id?: string;
          type?: string;
          title?: string;
          body?: string | null;
          reference_type?: string | null;
          reference_id?: string | null;
          is_read?: boolean;
          read_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_recipient_id_fkey';
            columns: ['recipient_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      activity_logs: {
        Row: {
          id: string;
          organization_id: string;
          actor_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string;
          changes: Json;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          actor_id?: string | null;
          action: string;
          entity_type: string;
          entity_id: string;
          changes?: Json;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          actor_id?: string | null;
          action?: string;
          entity_type?: string;
          entity_id?: string;
          changes?: Json;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'activity_logs_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
        ];
      };
      subscriptions: {
        Row: {
          id: string;
          organization_id: string;
          plan: Database['public']['Enums']['org_plan'];
          status: Database['public']['Enums']['subscription_status'];
          billing_cycle: Database['public']['Enums']['billing_cycle'];
          current_period_start: string;
          current_period_end: string;
          payment_provider: string | null;
          external_id: string | null;
          cancelled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          plan: Database['public']['Enums']['org_plan'];
          status?: Database['public']['Enums']['subscription_status'];
          billing_cycle?: Database['public']['Enums']['billing_cycle'];
          current_period_start: string;
          current_period_end: string;
          payment_provider?: string | null;
          external_id?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          plan?: Database['public']['Enums']['org_plan'];
          status?: Database['public']['Enums']['subscription_status'];
          billing_cycle?: Database['public']['Enums']['billing_cycle'];
          current_period_start?: string;
          current_period_end?: string;
          payment_provider?: string | null;
          external_id?: string | null;
          cancelled_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'subscriptions_organization_id_fkey';
            columns: ['organization_id'];
            isOneToOne: false;
            referencedRelation: 'organizations';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      calculate_task_completion_rate: {
        Args: {
          p_user_id: string;
          p_org_id: string;
          p_date_start?: string;
          p_date_end?: string;
        };
        Returns: number;
      };
      calculate_deadline_adherence: {
        Args: {
          p_user_id: string;
          p_org_id: string;
          p_date_start?: string;
          p_date_end?: string;
        };
        Returns: number;
      };
      calculate_avg_response_time: {
        Args: {
          p_user_id: string;
          p_org_id: string;
          p_date_start?: string;
          p_date_end?: string;
        };
        Returns: number;
      };
      get_flow_progress: {
        Args: {
          p_flow_id: string;
        };
        Returns: number;
      };
      recalculate_stage_dates: {
        Args: {
          p_flow_id: string;
          p_from_stage_id: string;
        };
        Returns: undefined;
      };
      auto_escalate_approvals: {
        Args: Record<string, never>;
        Returns: number;
      };
      create_notification: {
        Args: {
          p_recipient_id: string;
          p_org_id: string;
          p_type: string;
          p_title: string;
          p_body?: string;
          p_reference_type?: string;
          p_reference_id?: string;
        };
        Returns: string;
      };
    };
    Enums: {
      org_plan: 'free' | 'starter' | 'growth' | 'scale';
      org_role: 'owner' | 'admin' | 'manager' | 'member';
      team_role: 'leader' | 'member';
      invitation_status: 'pending' | 'accepted' | 'expired' | 'revoked';
      flow_status: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
      speed_mode: 'express' | 'normal';
      stage_type: 'task' | 'gate' | 'fork' | 'join' | 'milestone';
      stage_status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'blocked';
      connection_type: 'sequential' | 'conditional' | 'parallel';
      task_priority: 'low' | 'medium' | 'high' | 'urgent';
      task_status: 'todo' | 'in_progress' | 'in_review' | 'done' | 'cancelled';
      assignment_role: 'assignee' | 'reviewer' | 'observer';
      thread_type: 'task' | 'stage' | 'flow' | 'direct' | 'group';
      message_type: 'text' | 'system' | 'ai_summary';
      pin_type: 'decision' | 'action_item' | 'reference';
      metric_type:
        | 'task_completion'
        | 'deadline_adherence'
        | 'response_time'
        | 'process_contribution'
        | 'exception_handling';
      report_type: 'weekly' | 'monthly';
      approval_status:
        | 'pending'
        | 'approved'
        | 'rejected'
        | 'escalated'
        | 'cancelled';
      approval_rule_action: 'auto_approve' | 'skip_step' | 'escalate';
      escalation_reason: 'timeout' | 'manual' | 'rule';
      subscription_status: 'active' | 'past_due' | 'cancelled' | 'trialing';
      billing_cycle: 'monthly' | 'yearly';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Convenience type helpers
type PublicSchema = Database[Extract<keyof Database, 'public'>];

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema['Tables'] & PublicSchema['Views'])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']]['Tables'] &
        Database[PublicTableNameOrOptions['schema']]['Views'])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions['schema']]['Tables'] &
      Database[PublicTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema['Tables'] &
        PublicSchema['Views'])
    ? (PublicSchema['Tables'] &
        PublicSchema['Views'])[PublicTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema['Tables']
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions['schema']]['Tables']
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema['Tables']
    ? PublicSchema['Tables'][PublicTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema['Enums']
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions['schema']]['Enums'][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema['Enums']
    ? PublicSchema['Enums'][PublicEnumNameOrOptions]
    : never;
