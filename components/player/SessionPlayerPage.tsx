'use client';

import { useState, useCallback } from 'react';
import { useEffect } from 'react';
import { Insight } from '@/lib/types';
import { TimelineEvent } from '@/app/api/posthog/session/[sessionId]/events/route';
import { PlayerHeader } from './PlayerHeader';
import { SessionTimeline } from './SessionTimeline';
import { CenterPlayer } from './CenterPlayer';
import { InsightsSidebar } from './InsightsSidebar';
import { PlayerFooter } from './PlayerFooter';

interface SessionPlayerPageProps {
  sessionId: string;
  insight: Insight | null;
}

export function SessionPlayerPage({ sessionId, insight }: SessionPlayerPageProps) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [sessionStart, setSessionStart] = useState<string | null>(null);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [seekSeconds, setSeekSeconds] = useState<number | null>(null);

  useEffect(() => {
    async function loadEvents() {
      try {
        const res = await fetch(`/api/posthog/session/${encodeURIComponent(sessionId)}/events`);
        const data = await res.json();
        if (res.ok) {
          setEvents(data.events || []);
          setSessionStart(data.sessionStart || null);
        }
      } finally {
        setEventsLoading(false);
      }
    }
    loadEvents();
  }, [sessionId]);

  const handleSeek = useCallback((seconds: number) => {
    setSeekSeconds(seconds);
  }, []);

  return (
    <div className="flex h-screen flex-col bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <PlayerHeader
        sessionId={sessionId}
        insight={insight}
        sessionStart={sessionStart}
      />

      {/* 3-panel body */}
      <div className="flex flex-1 overflow-hidden">
        <SessionTimeline
          events={events}
          isLoading={eventsLoading}
          onSeek={handleSeek}
          activeSeconds={seekSeconds}
        />
        <CenterPlayer
          sessionId={sessionId}
          seekSeconds={seekSeconds}
        />
        <InsightsSidebar
          insight={insight}
          sessionId={sessionId}
        />
      </div>

      <PlayerFooter
        sessionId={sessionId}
        insightTitle={insight?.title}
      />
    </div>
  );
}
