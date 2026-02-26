import { NextResponse } from 'next/server';
import { testPostHogConnection } from '@/lib/posthog';

export async function GET() {
  const result = await testPostHogConnection();
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
