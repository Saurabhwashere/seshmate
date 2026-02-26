import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { fetchPostHogData, buildPromptSummary } from '@/lib/posthog';
import { analyzeWithClaude } from '@/lib/claude';
import { AnalyzeResponse } from '@/lib/types';

export async function POST() {
  const supabase = createServerClient();

  // 1. Insert analysis_runs row with status: running
  const { data: run, error: runInsertError } = await supabase
    .from('analysis_runs')
    .insert({ status: 'running' })
    .select()
    .single();

  if (runInsertError || !run) {
    return NextResponse.json(
      { error: runInsertError?.message || 'Failed to create analysis run' },
      { status: 500 }
    );
  }

  try {
    // 2. Fetch PostHog data in parallel
    const posthogData = await fetchPostHogData();

    // 3. Build structured summary for Claude
    const summary = buildPromptSummary(posthogData);

    // 4. Call Claude, parse JSON
    const claudeInsights = await analyzeWithClaude(summary);

    // 5. Bulk insert 5 insights rows
    const insightsToInsert = claudeInsights.map((insight) => ({
      analysis_run_id: run.id,
      rank: insight.rank,
      title: insight.title,
      description: insight.description,
      severity: insight.severity,
      category: insight.category,
      affected_sessions: insight.affected_sessions,
      fix_suggestion: insight.fix_suggestion,
      impact_reasoning: insight.impact_reasoning,
      session_ids: insight.session_ids,
    }));

    const { data: insights, error: insightsInsertError } = await supabase
      .from('insights')
      .insert(insightsToInsert)
      .select();

    if (insightsInsertError) {
      throw new Error(`Failed to insert insights: ${insightsInsertError.message}`);
    }

    // 6. Update analysis_runs status → completed
    await supabase
      .from('analysis_runs')
      .update({
        status: 'completed',
        sessions_analyzed: posthogData.totalSessions,
        events_analyzed: posthogData.totalEvents,
      })
      .eq('id', run.id);

    // 7. Return run_id and insights
    const response: AnalyzeResponse = { run_id: run.id, insights: insights || [] };
    return NextResponse.json(response);
  } catch (err) {
    // Mark run as failed
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    await supabase
      .from('analysis_runs')
      .update({ status: 'failed', error_message: errorMessage })
      .eq('id', run.id);

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

// Allow longer timeout for this route (PostHog + Claude ~20-30s)
export const maxDuration = 60;
