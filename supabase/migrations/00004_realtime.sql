-- FlowMind Realtime Subscriptions
-- Migration: 00004_realtime
-- Description: Enable Supabase Realtime on key tables for live updates

-- ============================================================
-- Enable Realtime Publications
-- ============================================================

-- Create a single publication for all realtime tables
-- Supabase uses the 'supabase_realtime' publication by default
ALTER PUBLICATION supabase_realtime ADD TABLE messages;
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE approvals;
ALTER PUBLICATION supabase_realtime ADD TABLE flows;
