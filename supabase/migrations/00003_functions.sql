-- FlowMind Database Functions
-- Migration: 00003_functions
-- Description: Business logic functions for ClearScore, FlowMap, and system helpers

-- ============================================================
-- 1. ClearScore: calculate_task_completion_rate
-- Returns the ratio of completed tasks to total tasks (0.0 - 1.0)
-- ============================================================
CREATE OR REPLACE FUNCTION calculate_task_completion_rate(
  p_user_id uuid,
  p_org_id uuid,
  p_date_start date DEFAULT (now() - interval '30 days')::date,
  p_date_end date DEFAULT now()::date
)
RETURNS numeric(10, 4) AS $$
DECLARE
  total_tasks integer;
  completed_tasks integer;
BEGIN
  SELECT count(*) INTO total_tasks
  FROM tasks t
  JOIN task_assignments ta ON ta.task_id = t.id
  WHERE ta.profile_id = p_user_id
    AND t.organization_id = p_org_id
    AND t.created_at >= p_date_start
    AND t.created_at < p_date_end + interval '1 day';

  IF total_tasks = 0 THEN
    RETURN 0.0;
  END IF;

  SELECT count(*) INTO completed_tasks
  FROM tasks t
  JOIN task_assignments ta ON ta.task_id = t.id
  WHERE ta.profile_id = p_user_id
    AND t.organization_id = p_org_id
    AND t.status = 'done'
    AND t.created_at >= p_date_start
    AND t.created_at < p_date_end + interval '1 day';

  RETURN (completed_tasks::numeric / total_tasks::numeric)::numeric(10, 4);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================
-- 2. ClearScore: calculate_deadline_adherence
-- Returns the ratio of tasks completed on or before deadline (0.0 - 1.0)
-- ============================================================
CREATE OR REPLACE FUNCTION calculate_deadline_adherence(
  p_user_id uuid,
  p_org_id uuid,
  p_date_start date DEFAULT (now() - interval '30 days')::date,
  p_date_end date DEFAULT now()::date
)
RETURNS numeric(10, 4) AS $$
DECLARE
  tasks_with_deadline integer;
  on_time_tasks integer;
BEGIN
  SELECT count(*) INTO tasks_with_deadline
  FROM tasks t
  JOIN task_assignments ta ON ta.task_id = t.id
  WHERE ta.profile_id = p_user_id
    AND t.organization_id = p_org_id
    AND t.due_date IS NOT NULL
    AND t.status = 'done'
    AND t.completed_at IS NOT NULL
    AND t.created_at >= p_date_start
    AND t.created_at < p_date_end + interval '1 day';

  IF tasks_with_deadline = 0 THEN
    RETURN 1.0; -- No deadlined tasks = perfect adherence
  END IF;

  SELECT count(*) INTO on_time_tasks
  FROM tasks t
  JOIN task_assignments ta ON ta.task_id = t.id
  WHERE ta.profile_id = p_user_id
    AND t.organization_id = p_org_id
    AND t.due_date IS NOT NULL
    AND t.status = 'done'
    AND t.completed_at IS NOT NULL
    AND t.completed_at <= t.due_date
    AND t.created_at >= p_date_start
    AND t.created_at < p_date_end + interval '1 day';

  RETURN (on_time_tasks::numeric / tasks_with_deadline::numeric)::numeric(10, 4);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================
-- 3. ClearScore: calculate_avg_response_time
-- Returns average response time in seconds for messages in threads
-- where the user is a participant
-- ============================================================
CREATE OR REPLACE FUNCTION calculate_avg_response_time(
  p_user_id uuid,
  p_org_id uuid,
  p_date_start date DEFAULT (now() - interval '30 days')::date,
  p_date_end date DEFAULT now()::date
)
RETURNS numeric(10, 4) AS $$
DECLARE
  avg_seconds numeric(10, 4);
BEGIN
  -- Calculate average time between a message mentioning the user
  -- and the user's next response in the same thread
  SELECT coalesce(avg(response_time), 0) INTO avg_seconds
  FROM (
    SELECT
      extract(epoch FROM (reply.created_at - mention_msg.created_at)) AS response_time
    FROM messages mention_msg
    JOIN message_threads mt ON mt.id = mention_msg.thread_id
    CROSS JOIN LATERAL (
      SELECT m2.created_at
      FROM messages m2
      WHERE m2.thread_id = mention_msg.thread_id
        AND m2.sender_id = p_user_id
        AND m2.created_at > mention_msg.created_at
      ORDER BY m2.created_at ASC
      LIMIT 1
    ) reply
    WHERE mt.organization_id = p_org_id
      AND mention_msg.sender_id != p_user_id
      AND mention_msg.mentions @> jsonb_build_array(jsonb_build_object('type', 'profile', 'id', p_user_id::text))
      AND mention_msg.created_at >= p_date_start
      AND mention_msg.created_at < p_date_end + interval '1 day'
  ) sub;

  RETURN coalesce(avg_seconds, 0);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================
-- 4. FlowMap: get_flow_progress
-- Returns completion percentage of a flow (0 - 100)
-- ============================================================
CREATE OR REPLACE FUNCTION get_flow_progress(p_flow_id uuid)
RETURNS numeric(5, 2) AS $$
DECLARE
  total_stages integer;
  completed_stages integer;
BEGIN
  SELECT count(*) INTO total_stages
  FROM stages
  WHERE flow_id = p_flow_id
    AND stage_type != 'fork'
    AND stage_type != 'join';

  IF total_stages = 0 THEN
    RETURN 0.0;
  END IF;

  SELECT count(*) INTO completed_stages
  FROM stages
  WHERE flow_id = p_flow_id
    AND status IN ('completed', 'skipped')
    AND stage_type != 'fork'
    AND stage_type != 'join';

  RETURN ((completed_stages::numeric / total_stages::numeric) * 100)::numeric(5, 2);
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- ============================================================
-- 5. FlowMap: recalculate_stage_dates
-- Recalculates due dates for all stages after the given stage
-- Used for Hotfix Insert and Rewind operations
-- ============================================================
CREATE OR REPLACE FUNCTION recalculate_stage_dates(
  p_flow_id uuid,
  p_from_stage_id uuid
)
RETURNS void AS $$
DECLARE
  stage_rec record;
  current_date_cursor timestamptz;
  from_sort_order integer;
BEGIN
  -- Get the sort_order and due_date of the starting stage
  SELECT sort_order, coalesce(due_date, now()) INTO from_sort_order, current_date_cursor
  FROM stages
  WHERE id = p_from_stage_id AND flow_id = p_flow_id;

  IF from_sort_order IS NULL THEN
    RAISE EXCEPTION 'Stage % not found in flow %', p_from_stage_id, p_flow_id;
  END IF;

  -- Iterate through subsequent stages and update their due_dates
  FOR stage_rec IN
    SELECT id, duration_days
    FROM stages
    WHERE flow_id = p_flow_id
      AND sort_order > from_sort_order
    ORDER BY sort_order ASC
  LOOP
    IF stage_rec.duration_days IS NOT NULL AND stage_rec.duration_days > 0 THEN
      current_date_cursor := current_date_cursor + (stage_rec.duration_days || ' days')::interval;
    END IF;

    UPDATE stages
    SET due_date = current_date_cursor
    WHERE id = stage_rec.id;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 6. DecisionFlow: auto_escalate_approvals
-- Check pending approvals past deadline and escalate them
-- Intended to be called by a cron/scheduled function
-- ============================================================
CREATE OR REPLACE FUNCTION auto_escalate_approvals()
RETURNS integer AS $$
DECLARE
  escalated_count integer := 0;
  approval_rec record;
  current_approver_id uuid;
  next_approver_id uuid;
  line_steps jsonb;
  timeout_hrs integer;
BEGIN
  FOR approval_rec IN
    SELECT a.id, a.approval_line_id, a.current_step, a.organization_id, a.title,
           al.steps
    FROM approvals a
    JOIN approval_lines al ON al.id = a.approval_line_id
    WHERE a.status = 'pending'
      AND a.created_at < now() - interval '48 hours'
  LOOP
    line_steps := approval_rec.steps;
    timeout_hrs := 48;

    -- Get current approver from steps array
    current_approver_id := (line_steps -> approval_rec.current_step ->> 'approver_id')::uuid;

    -- Try to get next step approver for escalation
    IF jsonb_array_length(line_steps) > (approval_rec.current_step + 1) THEN
      next_approver_id := (line_steps -> (approval_rec.current_step + 1) ->> 'approver_id')::uuid;

      -- Create escalation record
      INSERT INTO escalations (approval_id, from_profile_id, to_profile_id, reason, timeout_hours)
      VALUES (approval_rec.id, current_approver_id, next_approver_id, 'timeout', timeout_hrs);

      -- Update approval to next step
      UPDATE approvals
      SET current_step = current_step + 1,
          status = 'escalated',
          updated_at = now()
      WHERE id = approval_rec.id;

      -- Create notification for the new approver
      PERFORM create_notification(
        next_approver_id,
        approval_rec.organization_id,
        'escalation',
        '결재 에스컬레이션: ' || approval_rec.title,
        '기한 초과로 인해 결재가 에스컬레이션되었습니다.',
        'approval',
        approval_rec.id
      );

      escalated_count := escalated_count + 1;
    END IF;
  END LOOP;

  RETURN escalated_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- 7. System: create_notification
-- Helper function to create notifications
-- ============================================================
CREATE OR REPLACE FUNCTION create_notification(
  p_recipient_id uuid,
  p_org_id uuid,
  p_type varchar(50),
  p_title varchar(255),
  p_body text DEFAULT NULL,
  p_reference_type varchar(30) DEFAULT NULL,
  p_reference_id uuid DEFAULT NULL
)
RETURNS uuid AS $$
DECLARE
  notification_id uuid;
BEGIN
  INSERT INTO notifications (
    organization_id, recipient_id, type, title, body,
    reference_type, reference_id
  )
  VALUES (
    p_org_id, p_recipient_id, p_type, p_title, p_body,
    p_reference_type, p_reference_id
  )
  RETURNING id INTO notification_id;

  RETURN notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
