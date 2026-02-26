export type InsightSeverity = 'critical' | 'high' | 'medium';
export type InsightCategory = 'rage_click' | 'drop_off' | 'error' | 'confusion' | 'ab_test';
export type RunStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface AnalysisRun {
  id: string;
  created_at: string;
  status: RunStatus;
  sessions_analyzed: number;
  events_analyzed: number;
  error_message: string | null;
}

export interface Insight {
  id: string;
  analysis_run_id: string;
  created_at: string;
  rank: number;
  title: string;
  description: string;
  severity: InsightSeverity;
  category: InsightCategory;
  affected_sessions: number;
  fix_suggestion: string;
  impact_reasoning: string;
  session_ids: string[];
}

export interface ClaudeInsight {
  rank: number;
  title: string;
  description: string;
  severity: InsightSeverity;
  category: InsightCategory;
  affected_sessions: number;
  fix_suggestion: string;
  impact_reasoning: string;
  session_ids: string[];
}

export interface PostHogSummary {
  totalSessions: number;
  totalEvents: number;
  rageclickEvents: number;
  exceptionEvents: number;
  activeFeatureFlags: number;
  sessions: Array<{
    id: string;
    duration: number;
    click_count: number;
    rage_click_count: number;
    mouse_activity_count: number;
    start_url: string;
    end_url: string;
  }>;
  topEvents: Array<{
    event: string;
    count: number;
  }>;
  featureFlags: Array<{
    key: string;
    active: boolean;
    rollout_percentage: number;
  }>;
  funnelInsights: Array<{
    name: string;
    filters?: Record<string, unknown>;
  }>;
}

export interface AnalyzeResponse {
  run_id: string;
  insights: Insight[];
}

export interface InsightsResponse {
  run: AnalysisRun | null;
  insights: Insight[];
}
