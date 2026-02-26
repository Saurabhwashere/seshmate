import { NextRequest, NextResponse } from 'next/server';

const POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.posthog.com';
const POSTHOG_API_KEY = process.env.POSTHOG_API_KEY!;
const POSTHOG_PROJECT_ID = process.env.POSTHOG_PROJECT_ID!;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;

  if (!sessionId) {
    return NextResponse.json({ error: 'Missing sessionId' }, { status: 400 });
  }

  const url = `${POSTHOG_HOST}/api/projects/${POSTHOG_PROJECT_ID}/session_recordings/${sessionId}/sharing/`;

  // PATCH to enable sharing and retrieve the access token (idempotent)
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${POSTHOG_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ enabled: true }),
  });

  if (!res.ok) {
    const text = await res.text();
    return NextResponse.json(
      { error: `PostHog sharing API error: ${res.status} ${text.slice(0, 200)}` },
      { status: res.status }
    );
  }

  const data = await res.json();
  const accessToken: string = data.access_token ?? data.accessToken ?? '';

  if (!accessToken) {
    return NextResponse.json({ error: 'No access token in PostHog response' }, { status: 500 });
  }

  // Embed URL always uses app.posthog.com (PostHog's CDN-backed embed endpoint)
  const embedUrl = `https://app.posthog.com/embedded/${accessToken}`;

  return NextResponse.json({ embedUrl }, {
    headers: {
      // Cache for 1 hour — token doesn't change once sharing is enabled
      'Cache-Control': 'private, max-age=3600',
    },
  });
}
