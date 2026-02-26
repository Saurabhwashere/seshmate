import { PostHogSummary } from './types';

const POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.posthog.com';
const POSTHOG_API_KEY = process.env.POSTHOG_API_KEY!;
const POSTHOG_PROJECT_ID = process.env.POSTHOG_PROJECT_ID!;

async function posthogFetch(path: string): Promise<Response> {
  const url = `${POSTHOG_HOST}${path}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${POSTHOG_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });
  if (!response.ok) {
    throw new Error(`PostHog API error: ${response.status} ${response.statusText} for ${url}`);
  }
  return response;
}

export async function testPostHogConnection(): Promise<{ ok: boolean; projectName?: string; error?: string }> {
  try {
    const res = await posthogFetch(`/api/projects/${POSTHOG_PROJECT_ID}/`);
    const data = await res.json();
    return { ok: true, projectName: data.name };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Unknown error' };
  }
}

export async function fetchPostHogData(): Promise<PostHogSummary> {
  const [sessionsRes, eventsRes, insightsRes, flagsRes] = await Promise.allSettled([
    posthogFetch(
      `/api/projects/${POSTHOG_PROJECT_ID}/session_recordings/?date_from=-7d&limit=50`
    ).then((r) => r.json()),
    posthogFetch(
      `/api/projects/${POSTHOG_PROJECT_ID}/events/?event=%24rageclick,%24exception&date_from=-7d&limit=200`
    ).then((r) => r.json()),
    posthogFetch(
      `/api/projects/${POSTHOG_PROJECT_ID}/insights/?insight=TRENDS&date_from=-7d&limit=10`
    ).then((r) => r.json()),
    posthogFetch(`/api/projects/${POSTHOG_PROJECT_ID}/feature_flags/`).then((r) => r.json()),
  ]);

  // Sessions
  const sessionsData = sessionsRes.status === 'fulfilled' ? sessionsRes.value : { results: [] };
  const sessions: PostHogSummary['sessions'] = (sessionsData.results || []).slice(0, 20).map(
    (s: Record<string, unknown>) => ({
      id: s.id as string,
      duration: (s.recording_duration as number) || 0,
      click_count: (s.click_count as number) || 0,
      rage_click_count: (s.rage_click_count as number) || 0,
      mouse_activity_count: (s.mouse_activity_count as number) || 0,
      start_url: (s.start_url as string) || '',
      end_url: (s.end_url as string) || '',
    })
  );

  // Events
  const eventsData = eventsRes.status === 'fulfilled' ? eventsRes.value : { results: [] };
  const allEvents: Array<{ event: string }> = eventsData.results || [];
  const rageclickEvents = allEvents.filter((e) => e.event === '$rageclick').length;
  const exceptionEvents = allEvents.filter((e) => e.event === '$exception').length;

  // Count top events
  const eventCounts: Record<string, number> = {};
  for (const e of allEvents) {
    eventCounts[e.event] = (eventCounts[e.event] || 0) + 1;
  }
  const topEvents = Object.entries(eventCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([event, count]) => ({ event, count }));

  // Insights / Funnels
  const insightsData = insightsRes.status === 'fulfilled' ? insightsRes.value : { results: [] };
  const funnelInsights = (insightsData.results || []).slice(0, 5).map(
    (i: Record<string, unknown>) => ({
      name: (i.name as string) || 'Unnamed insight',
      filters: i.filters as Record<string, unknown> | undefined,
    })
  );

  // Feature Flags
  const flagsData = flagsRes.status === 'fulfilled' ? flagsRes.value : { results: [] };
  const featureFlags: Array<{ key: string; active: boolean; rollout_percentage: number }> = (flagsData.results || []).slice(0, 10).map(
    (f: Record<string, unknown>) => {
      const filters = f.filters as Record<string, unknown> | undefined;
      const groups = filters?.groups as Array<Record<string, unknown>> | undefined;
      const rollout = groups?.[0]?.rollout_percentage as number | undefined;
      return {
        key: (f.key as string) || '',
        active: (f.active as boolean) || false,
        rollout_percentage: rollout ?? 100,
      };
    }
  );

  const totalSessions = sessionsData.count || sessions.length;
  const totalEvents = eventsData.count || allEvents.length;

  return {
    totalSessions,
    totalEvents,
    rageclickEvents,
    exceptionEvents,
    activeFeatureFlags: featureFlags.filter((f) => f.active).length,
    sessions,
    topEvents,
    featureFlags,
    funnelInsights,
  };
}

export function buildPromptSummary(data: PostHogSummary): string {
  const lines: string[] = [
    `## PostHog Session Data Summary (Last 7 Days)`,
    ``,
    `### Overview`,
    `- Total sessions recorded: ${data.totalSessions}`,
    `- Total events captured: ${data.totalEvents}`,
    `- Rage click events: ${data.rageclickEvents}`,
    `- Exception/error events: ${data.exceptionEvents}`,
    `- Active feature flags: ${data.activeFeatureFlags}`,
    ``,
    `### Session Sample (up to 20 sessions)`,
  ];

  for (const s of data.sessions) {
    lines.push(
      `- Session ${s.id}: duration=${s.duration}s, clicks=${s.click_count}, rage_clicks=${s.rage_click_count}, start=${s.start_url}, end=${s.end_url}`
    );
  }

  lines.push(``, `### Top Events`);
  for (const e of data.topEvents) {
    lines.push(`- ${e.event}: ${e.count} occurrences`);
  }

  if (data.funnelInsights.length > 0) {
    lines.push(``, `### Saved Insights/Funnels`);
    for (const f of data.funnelInsights) {
      lines.push(`- ${f.name}`);
    }
  }

  if (data.featureFlags.length > 0) {
    lines.push(``, `### Feature Flags`);
    for (const f of data.featureFlags) {
      lines.push(`- ${f.key}: active=${f.active}, rollout=${f.rollout_percentage}%`);
    }
  }

  return lines.join('\n');
}
