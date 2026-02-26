import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';
import { InsightsResponse } from '@/lib/types';

export async function GET() {
  const supabase = createServerClient();

  // Get latest completed analysis run
  const { data: run, error: runError } = await supabase
    .from('analysis_runs')
    .select('*')
    .eq('status', 'completed')
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (runError || !run) {
    const response: InsightsResponse = { run: null, insights: [] };
    return NextResponse.json(response);
  }

  // Get insights for this run
  const { data: insights, error: insightsError } = await supabase
    .from('insights')
    .select('*')
    .eq('analysis_run_id', run.id)
    .order('rank', { ascending: true });

  if (insightsError) {
    return NextResponse.json({ error: insightsError.message }, { status: 500 });
  }

  const response: InsightsResponse = { run, insights: insights || [] };
  return NextResponse.json(response);
}
