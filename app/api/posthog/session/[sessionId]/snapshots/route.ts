import { NextResponse } from 'next/server';

const POSTHOG_API_KEY = process.env.POSTHOG_API_KEY!;
const POSTHOG_PROJECT_ID = process.env.POSTHOG_PROJECT_ID!;
const POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.posthog.com';

export type ConsoleLevel = 'log' | 'info' | 'warn' | 'error' | 'debug';

export interface ConsoleLog {
  level: ConsoleLevel;
  payload: string[];
  trace: string[];
  timestamp: number;
  relativeSeconds: number;
}

export async function GET(
  _req: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;

  const url = `${POSTHOG_HOST}/api/projects/${POSTHOG_PROJECT_ID}/session_recordings/${encodeURIComponent(sessionId)}/snapshots/`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${POSTHOG_API_KEY}` },
      next: { revalidate: 300 },
    });
  } catch {
    return NextResponse.json({ logs: [] });
  }

  if (!res.ok) {
    return NextResponse.json({ logs: [] });
  }

  let data: Record<string, unknown>;
  try {
    data = await res.json();
  } catch {
    return NextResponse.json({ logs: [] });
  }

  const logs: ConsoleLog[] = [];
  let sessionStart: number | null = null;

  const windowData = (data.snapshot_data_by_window_id ?? {}) as Record<string, unknown[]>;

  for (const windowEvents of Object.values(windowData)) {
    if (!Array.isArray(windowEvents)) continue;

    for (const event of windowEvents) {
      if (typeof event !== 'object' || event === null) continue;
      const e = event as Record<string, unknown>;

      if (sessionStart === null && typeof e.timestamp === 'number') {
        sessionStart = e.timestamp;
      }

      // rrweb plugin event (type 6) with rrweb/console@1
      if (
        e.type === 6 &&
        typeof e.data === 'object' && e.data !== null &&
        (e.data as Record<string, unknown>).plugin === 'rrweb/console@1'
      ) {
        const pluginPayload = ((e.data as Record<string, unknown>).payload ?? {}) as Record<string, unknown>;
        const level = (pluginPayload.level as ConsoleLevel) || 'log';
        const raw = pluginPayload.payload;
        const payload = Array.isArray(raw) ? raw.map(String) : [String(raw ?? '')];
        const rawTrace = pluginPayload.trace;
        const trace = Array.isArray(rawTrace) ? rawTrace.map(String) : [];
        const ts = typeof e.timestamp === 'number' ? e.timestamp : 0;

        logs.push({
          level,
          payload,
          trace,
          timestamp: ts,
          relativeSeconds: sessionStart ? Math.round((ts - sessionStart) / 1000) : 0,
        });
      }
    }
  }

  logs.sort((a, b) => a.timestamp - b.timestamp);

  return NextResponse.json({ logs }, {
    headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate' },
  });
}
