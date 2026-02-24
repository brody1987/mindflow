import { createClient } from './client';
import type { Tables, TablesInsert } from './database.types';

// ============================================================
// Flows
// ============================================================

export interface FlowFilters {
  status?: Tables<'flows'>['status'];
  category?: string;
  is_template?: boolean;
}

export async function getFlows(orgId: string, filters?: FlowFilters) {
  const supabase = createClient();

  let query = supabase
    .from('flows')
    .select('*')
    .eq('organization_id', orgId)
    .order('updated_at', { ascending: false });

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.category) {
    query = query.eq('category', filters.category);
  }
  if (filters?.is_template !== undefined) {
    query = query.eq('is_template', filters.is_template);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getFlow(flowId: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('flows')
    .select(
      '*, stages(*), stage_connections:stage_connections(*)',
    )
    .eq('id', flowId)
    .single();

  if (error) throw error;
  return data;
}

export async function createFlow(
  data: TablesInsert<'flows'>,
) {
  const supabase = createClient();

  const { data: flow, error } = await supabase
    .from('flows')
    .insert(data)
    .select()
    .single();

  if (error) throw error;
  return flow;
}

// ============================================================
// Tasks
// ============================================================

export interface TaskFilters {
  status?: Tables<'tasks'>['status'];
  priority?: Tables<'tasks'>['priority'];
  flow_id?: string;
  stage_id?: string;
  assigned_to?: string;
}

export async function getTasks(orgId: string, filters?: TaskFilters) {
  const supabase = createClient();

  let query = supabase
    .from('tasks')
    .select('*, task_assignments(*)')
    .eq('organization_id', orgId)
    .order('updated_at', { ascending: false });

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.priority) {
    query = query.eq('priority', filters.priority);
  }
  if (filters?.flow_id) {
    query = query.eq('flow_id', filters.flow_id);
  }
  if (filters?.stage_id) {
    query = query.eq('stage_id', filters.stage_id);
  }

  const { data, error } = await query;
  if (error) throw error;

  // If filtering by assigned user, filter client-side from join
  if (filters?.assigned_to) {
    return data.filter((task) =>
      task.task_assignments.some(
        (a: Tables<'task_assignments'>) => a.profile_id === filters.assigned_to,
      ),
    );
  }

  return data;
}

export async function getTask(taskId: string) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('tasks')
    .select('*, task_assignments(*, profile:profiles(*))')
    .eq('id', taskId)
    .single();

  if (error) throw error;
  return data;
}

// ============================================================
// Messages
// ============================================================

export async function getThreadMessages(
  threadId: string,
  limit = 50,
  cursor?: string,
) {
  const supabase = createClient();

  let query = supabase
    .from('messages')
    .select('*, sender:profiles(*)')
    .eq('thread_id', threadId)
    .order('created_at', { ascending: true })
    .limit(limit);

  if (cursor) {
    query = query.gt('created_at', cursor);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function sendMessage(
  threadId: string,
  content: string,
  options?: {
    messageType?: Tables<'messages'>['message_type'];
    parentId?: string;
    mentions?: Array<{ type: string; id: string }>;
    responseDeadline?: string;
  },
) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from('messages')
    .insert({
      thread_id: threadId,
      sender_id: user?.id ?? null,
      content,
      message_type: options?.messageType ?? 'text',
      parent_id: options?.parentId ?? null,
      mentions: (options?.mentions as unknown as Tables<'messages'>['mentions']) ?? [],
      response_deadline: options?.responseDeadline ?? null,
    })
    .select('*, sender:profiles(*)')
    .single();

  if (error) throw error;
  return data;
}

// ============================================================
// Approvals
// ============================================================

export async function getPendingApprovals(userId: string) {
  const supabase = createClient();

  // Get approvals where the current step's approver is this user
  const { data, error } = await supabase
    .from('approvals')
    .select('*, approval_line:approval_lines(*), stage:stages(*)')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) throw error;

  // Filter to approvals where the user is the current step approver
  return data.filter((approval) => {
    if (!approval.approval_line?.steps) return false;
    const steps = approval.approval_line.steps as Array<{
      approver_id: string;
      order: number;
    }>;
    const currentStep = steps[approval.current_step];
    return currentStep?.approver_id === userId;
  });
}

// ============================================================
// Notifications
// ============================================================

export async function getNotifications(userId: string, limit = 20) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('recipient_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

// ============================================================
// Performance Metrics
// ============================================================

export interface DateRange {
  start: string;
  end: string;
}

export async function getPerformanceMetrics(
  userId: string,
  dateRange: DateRange,
) {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('performance_metrics')
    .select('*')
    .eq('profile_id', userId)
    .gte('period_start', dateRange.start)
    .lte('period_end', dateRange.end)
    .order('period_start', { ascending: false });

  if (error) throw error;
  return data;
}
