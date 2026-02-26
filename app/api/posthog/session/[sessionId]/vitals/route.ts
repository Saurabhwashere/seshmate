import { NextResponse } from 'next/server';

const POSTHOG_API_KEY = process.env.POSTHOG_API_KEY!;
const POSTHOG_PROJECT_ID = process.env.POSTHOG_PROJECT_ID!;
const POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.posthog.com';

export type VitalRating = 'good' | 'needs-improvement' | 'poor';

export interface WebVital {
  name: string;
  value: number;
  formatted: string;
  rating: VitalRating;
}

// Google Core Web Vitals thresholds: [good, poor]
const THRESHOLDS: Record<string, [number, number]> = {
  LCP:  [2500,  4000],
  FID:  [100,   300],
  CLS:  [0.1,   0.25],
  TTFB: [800,   1800],
  INP:  [200,   500],
};

function getRating(name: string, value: number): VitalRating {
  const [good, poor] = THRESHOLDS[name] ?? [Infinity, Infinity];
  if (value <= good) return 'good';
  if (value <= poor) return 'needs-improvement';
  return 'poor';
}

function formatValue(name: string, value: number): string {
  if (name === 'CLS') return value.toFixed(3);
  if (value >= 1000) return `${(value / 1000).toFixed(1)}s`;
  return `${Math.round(value)}ms`;
}

export async function GET(
  _req: Request,
  { params }: { params: { sessionId: string } }
) {
  const { sessionId } = params;

  const properties = encodeURIComponent(
    JSON.stringify([{ key: '$session_id', value: sessionId, operator: 'exact', type: 'event' }])
  );
  const url = `${POSTHOG_HOST}/api/projects/${POSTHOG_PROJECT_ID}/events/?event=$web_vitals&properties=${properties}&limit=10`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${POSTHOG_API_KEY}` },
      next: { revalidate: 300 },
    });
  } catch {
    return NextResponse.json({ vitals: [] });
  }

  if (!res.ok) {
    return NextResponse.json({ vitals: [] });
  }

  const data = await res.json().catch(() => ({ results: [] }));
  const results: Record<string, unknown>[] = data.results ?? [];

  // Merge across all events — take first occurrence of each vital
  const merged: Record<string, number> = {};
  for (const event of results) {
    const props = (event.properties ?? {}) as Record<string, unknown>;
    for (const name of ['LCP', 'FID', 'CLS', 'TTFB', 'INP']) {
      const key = `$web_vitals_${name}_value`;
      if (props[key] !== undefined && merged[name] === undefined) {
        merged[name] = Number(props[key]);
      }
    }
  }

  const VITAL_ORDER = ['LCP', 'TTFB', 'FID', 'CLS', 'INP'];
  const vitals: WebVital[] = VITAL_ORDER
    .filter((name) => merged[name] !== undefined)
    .map((name) => ({
      name,
      value: merged[name],
      formatted: formatValue(name, merged[name]),
      rating: getRating(name, merged[name]),
    }));

  return NextResponse.json({ vitals }, {
    headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate' },
  });
}
