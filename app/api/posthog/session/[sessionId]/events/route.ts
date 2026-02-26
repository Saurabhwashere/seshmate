import { NextRequest, NextResponse } from 'next/server';

const POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.posthog.com';
const POSTHOG_API_KEY = process.env.POSTHOG_API_KEY!;
const POSTHOG_PROJECT_ID = process.env.POSTHOG_PROJECT_ID!;

export interface TimelineEvent {
  id: string;
  event: string;
  timestamp: string;
  relativeSeconds: number;
  url: string;
  properties: Record<string, unknown>;
}

const MEANINGFUL_EVENTS = new Set([
  '$pageview', '$pageleave', '$rageclick', '$exception',
  '$autocapture', 'click', 'submit', 'change',
]);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;

  const properties = JSON.stringify([
    { key: '$session_id', value: sessionId, operator: 'exact', type: 'event' },
  ]);

  const url = `${POSTHOG_HOST}/api/projects/${POSTHOG_PROJECT_ID}/events/?properties=${encodeURIComponent(properties)}&limit=150&orderBy=${encodeURIComponent('["timestamp"]')}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${POSTHOG_API_KEY}` },
  });

  if (!res.ok) {
    return NextResponse.json({ error: `PostHog API ${res.status}` }, { status: res.status });
  }

  const data = await res.json();
  const raw: Array<Record<string, unknown>> = data.results || [];

  // Filter to meaningful events only
  const filtered = raw.filter((e) => {
    const name = e.event as string;
    return MEANINGFUL_EVENTS.has(name) || !name.startsWith('$');
  });

  // Compute relative times from session start
  const timestamps = filtered.map((e) => new Date(e.timestamp as string).getTime());
  const sessionStart = timestamps.length ? Math.min(...timestamps) : Date.now();

  const events: TimelineEvent[] = filtered.map((e, i) => {
    const ts = new Date(e.timestamp as string).getTime();
    const props = (e.properties as Record<string, unknown>) || {};
    return {
      id: (e.id as string) || String(i),
      event: e.event as string,
      timestamp: e.timestamp as string,
      relativeSeconds: Math.round((ts - sessionStart) / 1000),
      url: (props.$current_url as string) || (props.$pathname as string) || '',
      properties: props,
    };
  });

  return NextResponse.json({ events, sessionStart: new Date(sessionStart).toISOString() });
}
