import { createServerClient } from '@/lib/supabase';
import { SessionPlayerPage } from '@/components/player/SessionPlayerPage';
import { Insight } from '@/lib/types';

interface PageProps {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ insightId?: string }>;
}

export default async function SessionPage({ params, searchParams }: PageProps) {
  const { sessionId } = await params;
  const { insightId } = await searchParams;

  let insight: Insight | null = null;

  if (insightId) {
    try {
      const supabase = createServerClient();
      const { data } = await supabase
        .from('insights')
        .select('*')
        .eq('id', insightId)
        .single();
      insight = data ?? null;
    } catch {
      // insight stays null
    }
  }

  return <SessionPlayerPage sessionId={sessionId} insight={insight} />;
}

export async function generateMetadata({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return { title: `Session ${sessionId.slice(0, 8)}… — SessionMate` };
}
