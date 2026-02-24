// ============================================================
// FlowMind Shared Types
// ============================================================

// ------------------------------------------------------------
// Common
// ------------------------------------------------------------

export type UUID = string;

export interface Timestamps {
  created_at: string;
  updated_at: string;
}

// ------------------------------------------------------------
// 1. Core Module
// ------------------------------------------------------------

export type OrgPlan = 'free' | 'starter' | 'growth' | 'scale';
export type OrgRole = 'owner' | 'admin' | 'manager' | 'member';
export type TeamRole = 'leader' | 'member';
export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export interface Organization extends Timestamps {
  id: UUID;
  name: string;
  slug: string;
  logo_url: string | null;
  plan: OrgPlan;
  max_members: number;
  settings: Record<string, unknown>;
}

export interface Profile extends Timestamps {
  id: UUID;
  organization_id: UUID | null;
  email: string;
  full_name: string;
  display_name: string | null;
  avatar_url: string | null;
  role: OrgRole;
  job_title: string | null;
  phone: string | null;
  is_active: boolean;
  last_seen_at: string | null;
}

export interface Team extends Timestamps {
  id: UUID;
  organization_id: UUID;
  name: string;
  description: string | null;
  color: string | null;
}

export interface TeamMember {
  id: UUID;
  team_id: UUID;
  profile_id: UUID;
  role: TeamRole;
  joined_at: string;
}

export interface Invitation {
  id: UUID;
  organization_id: UUID;
  email: string;
  role: OrgRole;
  invited_by: UUID | null;
  token: string;
  status: InvitationStatus;
  expires_at: string;
  created_at: string;
}

// ------------------------------------------------------------
// 2. FlowMap Module
// ------------------------------------------------------------

export type FlowStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived';
export type SpeedMode = 'express' | 'normal';
export type StageType = 'task' | 'gate' | 'fork' | 'join' | 'milestone';
export type StageStatus = 'pending' | 'in_progress' | 'completed' | 'skipped' | 'blocked';
export type ConnectionType = 'sequential' | 'conditional' | 'parallel';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done' | 'cancelled';
export type AssignmentRole = 'assignee' | 'reviewer' | 'observer';

export interface Flow extends Timestamps {
  id: UUID;
  organization_id: UUID;
  title: string;
  description: string | null;
  created_by: UUID | null;
  template_id: UUID | null;
  category: string | null;
  speed_mode: SpeedMode;
  status: FlowStatus;
  is_template: boolean;
  current_version: number;
  started_at: string | null;
  completed_at: string | null;
}

export interface FlowVersion {
  id: UUID;
  flow_id: UUID;
  version_number: number;
  snapshot: Record<string, unknown>;
  change_summary: string | null;
  created_by: UUID | null;
  created_at: string;
}

export interface Stage extends Timestamps {
  id: UUID;
  flow_id: UUID;
  title: string;
  description: string | null;
  stage_type: StageType;
  position_x: number;
  position_y: number;
  assignee_id: UUID | null;
  approver_id: UUID | null;
  team_id: UUID | null;
  deliverable: string | null;
  due_date: string | null;
  duration_days: number | null;
  sort_order: number;
  status: StageStatus;
  started_at: string | null;
  completed_at: string | null;
}

export interface StageConnection {
  id: UUID;
  flow_id: UUID;
  source_stage_id: UUID;
  target_stage_id: UUID;
  connection_type: ConnectionType;
  condition: Record<string, unknown> | null;
  label: string | null;
  created_at: string;
}

export interface Task extends Timestamps {
  id: UUID;
  stage_id: UUID | null;
  flow_id: UUID | null;
  organization_id: UUID;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  created_by: UUID | null;
  due_date: string | null;
  completed_at: string | null;
  metadata: Record<string, unknown>;
}

export interface TaskAssignment {
  id: UUID;
  task_id: UUID;
  profile_id: UUID;
  assigned_by: UUID | null;
  role: AssignmentRole;
  assigned_at: string;
}

// ------------------------------------------------------------
// 3. ContextChat Module
// ------------------------------------------------------------

export type ThreadType = 'task' | 'stage' | 'flow' | 'direct' | 'group';
export type MessageType = 'text' | 'system' | 'ai_summary';
export type PinType = 'decision' | 'action_item' | 'reference';

export interface Mention {
  type: 'profile' | 'task' | 'flow' | 'stage';
  id: UUID;
}

export interface ReadReceipt {
  profile_id: UUID;
  read_at: string;
}

export interface MessageThread extends Timestamps {
  id: UUID;
  organization_id: UUID;
  thread_type: ThreadType;
  reference_id: UUID | null;
  title: string | null;
  created_by: UUID | null;
  is_archived: boolean;
}

export interface Message extends Timestamps {
  id: UUID;
  thread_id: UUID;
  sender_id: UUID | null;
  content: string;
  message_type: MessageType;
  parent_id: UUID | null;
  mentions: Mention[];
  is_edited: boolean;
  read_by: ReadReceipt[];
  response_deadline: string | null;
}

export interface DecisionPin {
  id: UUID;
  message_id: UUID;
  thread_id: UUID;
  pinned_by: UUID | null;
  summary: string | null;
  pin_type: PinType;
  created_at: string;
}

export interface FileAttachment {
  id: UUID;
  organization_id: UUID;
  message_id: UUID | null;
  task_id: UUID | null;
  uploaded_by: UUID | null;
  file_name: string;
  file_size: number;
  mime_type: string;
  storage_path: string;
  created_at: string;
}

// ------------------------------------------------------------
// 4. ClearScore Module
// ------------------------------------------------------------

export type MetricType =
  | 'task_completion'
  | 'deadline_adherence'
  | 'response_time'
  | 'process_contribution'
  | 'exception_handling';

export type ReportType = 'weekly' | 'monthly';

export interface PerformanceMetric {
  id: UUID;
  organization_id: UUID;
  profile_id: UUID;
  period_start: string;
  period_end: string;
  metric_type: MetricType;
  value: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface PerformanceReport {
  id: UUID;
  organization_id: UUID;
  profile_id: UUID;
  report_type: ReportType;
  period_start: string;
  period_end: string;
  data: Record<string, unknown>;
  is_anonymized: boolean;
  generated_at: string;
  viewed_at: string | null;
}

// ------------------------------------------------------------
// 5. DecisionFlow Module
// ------------------------------------------------------------

export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'escalated' | 'cancelled';
export type ApprovalRuleAction = 'auto_approve' | 'skip_step' | 'escalate';
export type EscalationReason = 'timeout' | 'manual' | 'rule';

export interface ApprovalStep {
  approver_id: UUID;
  role: string;
  order: number;
}

export interface ApprovalLine extends Timestamps {
  id: UUID;
  organization_id: UUID;
  name: string;
  description: string | null;
  steps: ApprovalStep[];
  is_default: boolean;
  created_by: UUID | null;
}

export interface Approval extends Timestamps {
  id: UUID;
  organization_id: UUID;
  approval_line_id: UUID | null;
  stage_id: UUID | null;
  requested_by: UUID | null;
  current_step: number;
  status: ApprovalStatus;
  title: string;
  description: string | null;
  decided_at: string | null;
  decided_by: UUID | null;
  decision_comment: string | null;
}

export interface ApprovalRuleCondition {
  field: string;
  op: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'contains';
  value: unknown;
}

export interface ApprovalRule extends Timestamps {
  id: UUID;
  organization_id: UUID;
  name: string;
  condition: ApprovalRuleCondition;
  action: ApprovalRuleAction;
  approval_line_id: UUID | null;
  priority: number;
  is_active: boolean;
}

export interface Escalation {
  id: UUID;
  approval_id: UUID;
  from_profile_id: UUID | null;
  to_profile_id: UUID | null;
  reason: EscalationReason;
  timeout_hours: number | null;
  escalated_at: string;
}

// ------------------------------------------------------------
// 6. System Module
// ------------------------------------------------------------

export type NotificationType =
  | 'task_assigned'
  | 'task_completed'
  | 'approval_requested'
  | 'approval_decided'
  | 'stage_completed'
  | 'deadline_warning'
  | 'delay_alert'
  | 'mention'
  | 'flow_activated'
  | 'escalation'
  | 'invitation';

export type ReferenceType = 'task' | 'stage' | 'flow' | 'approval' | 'message';
export type ActivityAction =
  | 'created'
  | 'updated'
  | 'deleted'
  | 'completed'
  | 'approved'
  | 'rejected'
  | 'delegated'
  | 'rewound'
  | 'escalated'
  | 'activated'
  | 'paused'
  | 'archived';

export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled' | 'trialing';
export type BillingCycle = 'monthly' | 'yearly';

export interface Notification {
  id: UUID;
  organization_id: UUID;
  recipient_id: UUID;
  type: NotificationType;
  title: string;
  body: string | null;
  reference_type: ReferenceType | null;
  reference_id: UUID | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: UUID;
  organization_id: UUID;
  actor_id: UUID | null;
  action: ActivityAction;
  entity_type: string;
  entity_id: UUID;
  changes: Record<string, unknown>;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Subscription extends Timestamps {
  id: UUID;
  organization_id: UUID;
  plan: OrgPlan;
  status: SubscriptionStatus;
  billing_cycle: BillingCycle;
  current_period_start: string;
  current_period_end: string;
  payment_provider: string | null;
  external_id: string | null;
  cancelled_at: string | null;
}

// ------------------------------------------------------------
// API Request/Response Types
// ------------------------------------------------------------

export interface PaginationParams {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export interface CursorPaginatedResponse<T> {
  data: T[];
  next_cursor: string | null;
  has_more: boolean;
}

// Auth
export interface SignupRequest {
  email: string;
  password: string;
  full_name: string;
  organization_name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: Profile;
}

// Flows
export interface CreateFlowRequest {
  title: string;
  description?: string;
  category?: string;
  speed_mode?: SpeedMode;
  is_template?: boolean;
}

export interface UpdateFlowRequest {
  title?: string;
  description?: string;
  category?: string;
  speed_mode?: SpeedMode;
  status?: FlowStatus;
}

// Stages
export interface CreateStageRequest {
  title: string;
  description?: string;
  stage_type?: StageType;
  position_x: number;
  position_y: number;
  assignee_id?: UUID;
  approver_id?: UUID;
  team_id?: UUID;
  deliverable?: string;
  due_date?: string;
  duration_days?: number;
}

export interface UpdateStageRequest {
  title?: string;
  description?: string;
  stage_type?: StageType;
  position_x?: number;
  position_y?: number;
  assignee_id?: UUID | null;
  approver_id?: UUID | null;
  team_id?: UUID | null;
  deliverable?: string;
  due_date?: string;
  duration_days?: number;
  status?: StageStatus;
}

// Stage Connections
export interface CreateConnectionRequest {
  source_stage_id: UUID;
  target_stage_id: UUID;
  connection_type?: ConnectionType;
  condition?: Record<string, unknown>;
  label?: string;
}

// Tasks
export interface CreateTaskRequest {
  stage_id?: UUID;
  flow_id?: UUID;
  title: string;
  description?: string;
  priority?: TaskPriority;
  due_date?: string;
  metadata?: Record<string, unknown>;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  due_date?: string;
  metadata?: Record<string, unknown>;
}

// Messages
export interface SendMessageRequest {
  content: string;
  message_type?: MessageType;
  parent_id?: UUID;
  mentions?: Mention[];
  response_deadline?: string;
}

// Approvals
export interface CreateApprovalRequest {
  approval_line_id?: UUID;
  stage_id: UUID;
  title: string;
  description?: string;
}

export interface ApprovalDecisionRequest {
  comment?: string;
}

// Invitations
export interface CreateInvitationRequest {
  email: string;
  role?: OrgRole;
}

// Teams
export interface CreateTeamRequest {
  name: string;
  description?: string;
  color?: string;
}

export interface UpdateTeamRequest {
  name?: string;
  description?: string;
  color?: string;
}
