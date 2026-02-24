-- FlowMind Initial Schema
-- Migration: 00001_initial_schema
-- Description: Create all tables for FlowMind platform

-- ============================================================
-- Extensions
-- ============================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- Helper: updated_at trigger function
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. CORE MODULE
-- ============================================================

-- organizations
CREATE TABLE organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(255) NOT NULL,
  slug varchar(100) UNIQUE NOT NULL,
  logo_url text,
  plan varchar(20) NOT NULL DEFAULT 'free'
    CHECK (plan IN ('free', 'starter', 'growth', 'scale')),
  max_members integer NOT NULL DEFAULT 5,
  settings jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_organizations_slug ON organizations (slug);

CREATE TRIGGER trg_organizations_updated_at
  BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- profiles
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id uuid REFERENCES organizations(id),
  email varchar(255) NOT NULL,
  full_name varchar(255) NOT NULL,
  display_name varchar(100),
  avatar_url text,
  role varchar(20) NOT NULL DEFAULT 'member'
    CHECK (role IN ('owner', 'admin', 'manager', 'member')),
  job_title varchar(255),
  phone varchar(50),
  is_active boolean DEFAULT true,
  last_seen_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_profiles_org ON profiles (organization_id);
CREATE INDEX idx_profiles_email ON profiles (email);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- teams
CREATE TABLE teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name varchar(255) NOT NULL,
  description text,
  color varchar(7),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_teams_org ON teams (organization_id);

CREATE TRIGGER trg_teams_updated_at
  BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- team_members
CREATE TABLE team_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id uuid NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role varchar(20) NOT NULL DEFAULT 'member'
    CHECK (role IN ('leader', 'member')),
  joined_at timestamptz DEFAULT now(),
  UNIQUE (team_id, profile_id)
);

CREATE INDEX idx_team_members_team ON team_members (team_id);
CREATE INDEX idx_team_members_profile ON team_members (profile_id);

-- invitations
CREATE TABLE invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email varchar(255) NOT NULL,
  role varchar(20) NOT NULL DEFAULT 'member'
    CHECK (role IN ('admin', 'manager', 'member')),
  invited_by uuid REFERENCES profiles(id),
  token varchar(255) UNIQUE NOT NULL,
  status varchar(20) DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'expired', 'revoked')),
  expires_at timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_invitations_token ON invitations (token);
CREATE INDEX idx_invitations_org_email ON invitations (organization_id, email);

-- ============================================================
-- 2. FLOWMAP MODULE
-- ============================================================

-- flows
CREATE TABLE flows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title varchar(255) NOT NULL,
  description text,
  created_by uuid REFERENCES profiles(id),
  template_id uuid REFERENCES flows(id),
  category varchar(50),
  speed_mode varchar(20) DEFAULT 'normal'
    CHECK (speed_mode IN ('express', 'normal')),
  status varchar(20) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'active', 'paused', 'completed', 'archived')),
  is_template boolean DEFAULT false,
  current_version integer DEFAULT 1,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_flows_org ON flows (organization_id);
CREATE INDEX idx_flows_status ON flows (organization_id, status);
CREATE INDEX idx_flows_template ON flows (is_template) WHERE is_template = true;

CREATE TRIGGER trg_flows_updated_at
  BEFORE UPDATE ON flows
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- flow_versions
CREATE TABLE flow_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flow_id uuid NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
  version_number integer NOT NULL,
  snapshot jsonb NOT NULL,
  change_summary text,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE (flow_id, version_number)
);

CREATE INDEX idx_flow_versions_flow ON flow_versions (flow_id);

-- stages
CREATE TABLE stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flow_id uuid NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
  title varchar(255) NOT NULL,
  description text,
  stage_type varchar(30) NOT NULL DEFAULT 'task'
    CHECK (stage_type IN ('task', 'gate', 'fork', 'join', 'milestone')),
  position_x float NOT NULL DEFAULT 0,
  position_y float NOT NULL DEFAULT 0,
  assignee_id uuid REFERENCES profiles(id),
  approver_id uuid REFERENCES profiles(id),
  team_id uuid REFERENCES teams(id),
  deliverable text,
  due_date timestamptz,
  duration_days integer,
  sort_order integer DEFAULT 0,
  status varchar(20) DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_progress', 'completed', 'skipped', 'blocked')),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_stages_flow ON stages (flow_id);
CREATE INDEX idx_stages_assignee ON stages (assignee_id);
CREATE INDEX idx_stages_status ON stages (flow_id, status);

CREATE TRIGGER trg_stages_updated_at
  BEFORE UPDATE ON stages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- stage_connections
CREATE TABLE stage_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  flow_id uuid NOT NULL REFERENCES flows(id) ON DELETE CASCADE,
  source_stage_id uuid NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
  target_stage_id uuid NOT NULL REFERENCES stages(id) ON DELETE CASCADE,
  connection_type varchar(20) DEFAULT 'sequential'
    CHECK (connection_type IN ('sequential', 'conditional', 'parallel')),
  condition jsonb,
  label varchar(100),
  created_at timestamptz DEFAULT now(),
  UNIQUE (source_stage_id, target_stage_id)
);

CREATE INDEX idx_stage_connections_flow ON stage_connections (flow_id);
CREATE INDEX idx_stage_connections_source ON stage_connections (source_stage_id);
CREATE INDEX idx_stage_connections_target ON stage_connections (target_stage_id);

-- tasks
CREATE TABLE tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_id uuid REFERENCES stages(id) ON DELETE CASCADE,
  flow_id uuid REFERENCES flows(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  title varchar(255) NOT NULL,
  description text,
  priority varchar(10) DEFAULT 'medium'
    CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  status varchar(20) DEFAULT 'todo'
    CHECK (status IN ('todo', 'in_progress', 'in_review', 'done', 'cancelled')),
  created_by uuid REFERENCES profiles(id),
  due_date timestamptz,
  completed_at timestamptz,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_tasks_stage ON tasks (stage_id);
CREATE INDEX idx_tasks_flow ON tasks (flow_id);
CREATE INDEX idx_tasks_org_status ON tasks (organization_id, status);

CREATE TRIGGER trg_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- task_assignments
CREATE TABLE task_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  assigned_by uuid REFERENCES profiles(id),
  role varchar(20) DEFAULT 'assignee'
    CHECK (role IN ('assignee', 'reviewer', 'observer')),
  assigned_at timestamptz DEFAULT now(),
  UNIQUE (task_id, profile_id)
);

CREATE INDEX idx_task_assignments_task ON task_assignments (task_id);
CREATE INDEX idx_task_assignments_profile ON task_assignments (profile_id);

-- ============================================================
-- 3. CONTEXTCHAT MODULE
-- ============================================================

-- message_threads
CREATE TABLE message_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  thread_type varchar(20) NOT NULL
    CHECK (thread_type IN ('task', 'stage', 'flow', 'direct', 'group')),
  reference_id uuid,
  title varchar(255),
  created_by uuid REFERENCES profiles(id),
  is_archived boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_threads_org ON message_threads (organization_id);
CREATE INDEX idx_threads_reference ON message_threads (thread_type, reference_id);

CREATE TRIGGER trg_threads_updated_at
  BEFORE UPDATE ON message_threads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- messages
CREATE TABLE messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
  sender_id uuid REFERENCES profiles(id),
  content text NOT NULL,
  message_type varchar(20) DEFAULT 'text'
    CHECK (message_type IN ('text', 'system', 'ai_summary')),
  parent_id uuid REFERENCES messages(id),
  mentions jsonb DEFAULT '[]',
  is_edited boolean DEFAULT false,
  read_by jsonb DEFAULT '[]',
  response_deadline timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_messages_thread ON messages (thread_id, created_at);
CREATE INDEX idx_messages_sender ON messages (sender_id);

CREATE TRIGGER trg_messages_updated_at
  BEFORE UPDATE ON messages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- decision_pins
CREATE TABLE decision_pins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  thread_id uuid NOT NULL REFERENCES message_threads(id) ON DELETE CASCADE,
  pinned_by uuid REFERENCES profiles(id),
  summary text,
  pin_type varchar(20) DEFAULT 'decision'
    CHECK (pin_type IN ('decision', 'action_item', 'reference')),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_decision_pins_thread ON decision_pins (thread_id);

-- file_attachments
CREATE TABLE file_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  message_id uuid REFERENCES messages(id) ON DELETE SET NULL,
  task_id uuid REFERENCES tasks(id) ON DELETE SET NULL,
  uploaded_by uuid REFERENCES profiles(id),
  file_name varchar(255) NOT NULL,
  file_size bigint NOT NULL,
  mime_type varchar(100) NOT NULL,
  storage_path text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_attachments_message ON file_attachments (message_id);
CREATE INDEX idx_attachments_task ON file_attachments (task_id);

-- ============================================================
-- 4. CLEARSCORE MODULE
-- ============================================================

-- performance_metrics
CREATE TABLE performance_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  period_start date NOT NULL,
  period_end date NOT NULL,
  metric_type varchar(30) NOT NULL
    CHECK (metric_type IN (
      'task_completion', 'deadline_adherence', 'response_time',
      'process_contribution', 'exception_handling'
    )),
  value numeric(10,4) NOT NULL,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  UNIQUE (profile_id, period_start, period_end, metric_type)
);

CREATE INDEX idx_metrics_profile_period ON performance_metrics (profile_id, period_start, period_end);
CREATE INDEX idx_metrics_org ON performance_metrics (organization_id, period_start);

-- performance_reports
CREATE TABLE performance_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  report_type varchar(20) NOT NULL
    CHECK (report_type IN ('weekly', 'monthly')),
  period_start date NOT NULL,
  period_end date NOT NULL,
  data jsonb NOT NULL,
  is_anonymized boolean DEFAULT false,
  generated_at timestamptz DEFAULT now(),
  viewed_at timestamptz
);

CREATE INDEX idx_reports_profile ON performance_reports (profile_id, period_start);
CREATE INDEX idx_reports_org ON performance_reports (organization_id, report_type, period_start);

-- ============================================================
-- 5. DECISIONFLOW MODULE
-- ============================================================

-- approval_lines
CREATE TABLE approval_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name varchar(255) NOT NULL,
  description text,
  steps jsonb NOT NULL,
  is_default boolean DEFAULT false,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_approval_lines_org ON approval_lines (organization_id);

CREATE TRIGGER trg_approval_lines_updated_at
  BEFORE UPDATE ON approval_lines
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- approvals
CREATE TABLE approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  approval_line_id uuid REFERENCES approval_lines(id),
  stage_id uuid REFERENCES stages(id) ON DELETE CASCADE,
  requested_by uuid REFERENCES profiles(id),
  current_step integer DEFAULT 0,
  status varchar(20) DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected', 'escalated', 'cancelled')),
  title varchar(255) NOT NULL,
  description text,
  decided_at timestamptz,
  decided_by uuid REFERENCES profiles(id),
  decision_comment text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_approvals_stage ON approvals (stage_id);
CREATE INDEX idx_approvals_status ON approvals (organization_id, status);

CREATE TRIGGER trg_approvals_updated_at
  BEFORE UPDATE ON approvals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- approval_rules
CREATE TABLE approval_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name varchar(255) NOT NULL,
  condition jsonb NOT NULL,
  action varchar(20) NOT NULL
    CHECK (action IN ('auto_approve', 'skip_step', 'escalate')),
  approval_line_id uuid REFERENCES approval_lines(id),
  priority integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_approval_rules_org ON approval_rules (organization_id, is_active);

CREATE TRIGGER trg_approval_rules_updated_at
  BEFORE UPDATE ON approval_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- escalations
CREATE TABLE escalations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  approval_id uuid NOT NULL REFERENCES approvals(id) ON DELETE CASCADE,
  from_profile_id uuid REFERENCES profiles(id),
  to_profile_id uuid REFERENCES profiles(id),
  reason varchar(20) NOT NULL
    CHECK (reason IN ('timeout', 'manual', 'rule')),
  timeout_hours integer,
  escalated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_escalations_approval ON escalations (approval_id);

-- ============================================================
-- 6. SYSTEM MODULE
-- ============================================================

-- notifications
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type varchar(50) NOT NULL,
  title varchar(255) NOT NULL,
  body text,
  reference_type varchar(30),
  reference_id uuid,
  is_read boolean DEFAULT false,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_notifications_recipient ON notifications (recipient_id, is_read, created_at);
CREATE INDEX idx_notifications_org ON notifications (organization_id);

-- activity_logs
CREATE TABLE activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES profiles(id),
  action varchar(50) NOT NULL,
  entity_type varchar(30) NOT NULL,
  entity_id uuid NOT NULL,
  changes jsonb DEFAULT '{}',
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_activity_logs_entity ON activity_logs (entity_type, entity_id);
CREATE INDEX idx_activity_logs_org ON activity_logs (organization_id, created_at);
CREATE INDEX idx_activity_logs_actor ON activity_logs (actor_id, created_at);

-- subscriptions
CREATE TABLE subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  plan varchar(20) NOT NULL
    CHECK (plan IN ('free', 'starter', 'growth', 'scale')),
  status varchar(20) DEFAULT 'active'
    CHECK (status IN ('active', 'past_due', 'cancelled', 'trialing')),
  billing_cycle varchar(10) DEFAULT 'monthly'
    CHECK (billing_cycle IN ('monthly', 'yearly')),
  current_period_start timestamptz NOT NULL,
  current_period_end timestamptz NOT NULL,
  payment_provider varchar(20),
  external_id varchar(255),
  cancelled_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_subscriptions_org ON subscriptions (organization_id);
CREATE INDEX idx_subscriptions_status ON subscriptions (status);

CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- 7. ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE flows ENABLE ROW LEVEL SECURITY;
ALTER TABLE flow_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE decision_pins ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE approval_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE escalations ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Organization isolation: users can only access rows in their organization
-- These policies use the organization_id from the user's JWT claims.

-- Helper function to get current user's organization_id from JWT
CREATE OR REPLACE FUNCTION auth.organization_id()
RETURNS uuid AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'organization_id')::uuid;
$$ LANGUAGE sql STABLE;

-- Organizations: members can view their own org
CREATE POLICY "org_member_select" ON organizations
  FOR SELECT USING (id = auth.organization_id());

CREATE POLICY "org_owner_update" ON organizations
  FOR UPDATE USING (id = auth.organization_id());

-- Profiles: members can see profiles in their org
CREATE POLICY "profiles_org_select" ON profiles
  FOR SELECT USING (organization_id = auth.organization_id());

CREATE POLICY "profiles_self_update" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- Teams: org-scoped
CREATE POLICY "teams_org_select" ON teams
  FOR SELECT USING (organization_id = auth.organization_id());

CREATE POLICY "teams_org_insert" ON teams
  FOR INSERT WITH CHECK (organization_id = auth.organization_id());

CREATE POLICY "teams_org_update" ON teams
  FOR UPDATE USING (organization_id = auth.organization_id());

CREATE POLICY "teams_org_delete" ON teams
  FOR DELETE USING (organization_id = auth.organization_id());

-- Team members: accessible if team is in user's org
CREATE POLICY "team_members_org_select" ON team_members
  FOR SELECT USING (
    team_id IN (SELECT id FROM teams WHERE organization_id = auth.organization_id())
  );

CREATE POLICY "team_members_org_insert" ON team_members
  FOR INSERT WITH CHECK (
    team_id IN (SELECT id FROM teams WHERE organization_id = auth.organization_id())
  );

CREATE POLICY "team_members_org_delete" ON team_members
  FOR DELETE USING (
    team_id IN (SELECT id FROM teams WHERE organization_id = auth.organization_id())
  );

-- Invitations: org-scoped
CREATE POLICY "invitations_org_all" ON invitations
  FOR ALL USING (organization_id = auth.organization_id());

-- Flows: org-scoped
CREATE POLICY "flows_org_all" ON flows
  FOR ALL USING (organization_id = auth.organization_id());

-- Flow versions: accessible if flow is in user's org
CREATE POLICY "flow_versions_org_select" ON flow_versions
  FOR SELECT USING (
    flow_id IN (SELECT id FROM flows WHERE organization_id = auth.organization_id())
  );

CREATE POLICY "flow_versions_org_insert" ON flow_versions
  FOR INSERT WITH CHECK (
    flow_id IN (SELECT id FROM flows WHERE organization_id = auth.organization_id())
  );

-- Stages: accessible if flow is in user's org
CREATE POLICY "stages_org_all" ON stages
  FOR ALL USING (
    flow_id IN (SELECT id FROM flows WHERE organization_id = auth.organization_id())
  );

-- Stage connections: accessible if flow is in user's org
CREATE POLICY "stage_connections_org_all" ON stage_connections
  FOR ALL USING (
    flow_id IN (SELECT id FROM flows WHERE organization_id = auth.organization_id())
  );

-- Tasks: org-scoped
CREATE POLICY "tasks_org_all" ON tasks
  FOR ALL USING (organization_id = auth.organization_id());

-- Task assignments: accessible if task is in user's org
CREATE POLICY "task_assignments_org_all" ON task_assignments
  FOR ALL USING (
    task_id IN (SELECT id FROM tasks WHERE organization_id = auth.organization_id())
  );

-- Message threads: org-scoped
CREATE POLICY "threads_org_all" ON message_threads
  FOR ALL USING (organization_id = auth.organization_id());

-- Messages: accessible if thread is in user's org
CREATE POLICY "messages_org_all" ON messages
  FOR ALL USING (
    thread_id IN (SELECT id FROM message_threads WHERE organization_id = auth.organization_id())
  );

-- Decision pins: accessible if thread is in user's org
CREATE POLICY "decision_pins_org_all" ON decision_pins
  FOR ALL USING (
    thread_id IN (SELECT id FROM message_threads WHERE organization_id = auth.organization_id())
  );

-- File attachments: org-scoped
CREATE POLICY "file_attachments_org_all" ON file_attachments
  FOR ALL USING (organization_id = auth.organization_id());

-- Performance metrics: org-scoped
CREATE POLICY "metrics_org_all" ON performance_metrics
  FOR ALL USING (organization_id = auth.organization_id());

-- Performance reports: org-scoped
CREATE POLICY "reports_org_all" ON performance_reports
  FOR ALL USING (organization_id = auth.organization_id());

-- Approval lines: org-scoped
CREATE POLICY "approval_lines_org_all" ON approval_lines
  FOR ALL USING (organization_id = auth.organization_id());

-- Approvals: org-scoped
CREATE POLICY "approvals_org_all" ON approvals
  FOR ALL USING (organization_id = auth.organization_id());

-- Approval rules: org-scoped
CREATE POLICY "approval_rules_org_all" ON approval_rules
  FOR ALL USING (organization_id = auth.organization_id());

-- Escalations: accessible if approval is in user's org
CREATE POLICY "escalations_org_all" ON escalations
  FOR ALL USING (
    approval_id IN (SELECT id FROM approvals WHERE organization_id = auth.organization_id())
  );

-- Notifications: user can only see their own
CREATE POLICY "notifications_self_select" ON notifications
  FOR SELECT USING (recipient_id = auth.uid());

CREATE POLICY "notifications_self_update" ON notifications
  FOR UPDATE USING (recipient_id = auth.uid());

-- Activity logs: org-scoped, read-only for most users
CREATE POLICY "activity_logs_org_select" ON activity_logs
  FOR SELECT USING (organization_id = auth.organization_id());

-- Subscriptions: org-scoped
CREATE POLICY "subscriptions_org_all" ON subscriptions
  FOR ALL USING (organization_id = auth.organization_id());
