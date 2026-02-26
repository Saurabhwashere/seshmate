-- SessionMate Database Schema
-- Run this in your Supabase SQL editor: https://supabase.com/dashboard/project/_/sql

CREATE TABLE analysis_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'pending',  -- pending|running|completed|failed
  sessions_analyzed INTEGER DEFAULT 0,
  events_analyzed INTEGER DEFAULT 0,
  error_message TEXT
);

CREATE TABLE insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_run_id UUID REFERENCES analysis_runs(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  rank INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  severity TEXT NOT NULL,        -- critical|high|medium
  category TEXT NOT NULL,        -- rage_click|drop_off|error|confusion|ab_test
  affected_sessions INTEGER NOT NULL,
  fix_suggestion TEXT NOT NULL,
  impact_reasoning TEXT NOT NULL,
  session_ids TEXT[] DEFAULT '{}'
);

-- If you already created the table, run this migration instead:
-- ALTER TABLE insights ADD COLUMN IF NOT EXISTS session_ids TEXT[] DEFAULT '{}';

-- Index for fast lookup of latest completed run
CREATE INDEX idx_analysis_runs_status_created ON analysis_runs(status, created_at DESC);
CREATE INDEX idx_insights_run_rank ON insights(analysis_run_id, rank ASC);
