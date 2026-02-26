'use client';

import { useState, useEffect } from 'react';
import { Loader2, AlertCircle, Monitor, Maximize2, ExternalLink } from 'lucide-react';

interface CenterPlayerProps {
  sessionId: string;
  seekSeconds: number | null;
}

type EmbedState =
  | { status: 'loading' }
  | { status: 'ready'; baseUrl: string }
  | { status: 'error'; message: string };

const PROJECT_ID = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_ID || '';

export function CenterPlayer({ sessionId, seekSeconds }: CenterPlayerProps) {
  const [embedState, setEmbedState] = useState<EmbedState>({ status: 'loading' });
  const [iframeKey, setIframeKey] = useState(0);

  useEffect(() => {
    async function fetchEmbed() {
      try {
        const res = await fetch(`/api/posthog/recording/${encodeURIComponent(sessionId)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load');
        setEmbedState({ status: 'ready', baseUrl: data.embedUrl });
      } catch (err) {
        setEmbedState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    }
    fetchEmbed();
  }, [sessionId]);

  // Rebuild iframe src when seekSeconds changes (appends ?t= param)
  const iframeSrc =
    embedState.status === 'ready'
      ? seekSeconds !== null && seekSeconds > 0
        ? `${embedState.baseUrl}?t=${seekSeconds}`
        : embedState.baseUrl
      : '';

  // Force iframe reload on seek by bumping key
  const [prevSeek, setPrevSeek] = useState<number | null>(null);
  useEffect(() => {
    if (seekSeconds !== null && seekSeconds !== prevSeek) {
      setPrevSeek(seekSeconds);
      setIframeKey((k) => k + 1);
    }
  }, [seekSeconds, prevSeek]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-slate-100 dark:bg-slate-950 overflow-hidden">
      {/* Browser chrome mockup */}
      <div className="flex h-full w-full max-w-5xl flex-col px-4 py-4">
        {/* Device frame header */}
        <div className="flex items-center gap-2 rounded-t-xl border border-b-0 border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-900 px-4 py-2.5">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-red-500/60" />
            <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
            <div className="h-3 w-3 rounded-full bg-green-500/60" />
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="flex h-6 min-w-0 max-w-xs items-center gap-1.5 rounded-md bg-slate-300 dark:bg-slate-800 px-3 text-xs text-slate-500">
              <Monitor className="h-3 w-3 shrink-0" />
              <span className="truncate font-mono text-[11px]">Session Replay</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {embedState.status === 'ready' && (
              <>
                <a
                  href={`https://us.posthog.com/project/${PROJECT_ID}/replay/${sessionId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-400 transition-colors"
                  title="Open in PostHog"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  onClick={() => setIframeKey((k) => k + 1)}
                  className="text-slate-400 hover:text-slate-600 dark:text-slate-600 dark:hover:text-slate-400 transition-colors"
                  title="Fullscreen"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Player area */}
        <div className="flex-1 overflow-hidden rounded-b-xl border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900">
          {embedState.status === 'loading' && (
            <div className="flex h-full items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Loading session player...</p>
              </div>
            </div>
          )}
          {embedState.status === 'error' && (
            <div className="flex h-full items-center justify-center px-8">
              <div className="flex flex-col items-center gap-3 text-center">
                <AlertCircle className="h-8 w-8 text-red-400" />
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">Failed to load recording</p>
                <p className="text-xs text-slate-500 max-w-sm">{embedState.message}</p>
                <a
                  href={`https://us.posthog.com/project/${PROJECT_ID}/replay/${sessionId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 px-3 py-2 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  Open in PostHog <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          )}
          {embedState.status === 'ready' && (
            <iframe
              key={iframeKey}
              src={iframeSrc}
              className="h-full w-full border-0"
              allowFullScreen
              allow="fullscreen"
              title={`Session ${sessionId}`}
            />
          )}
        </div>

        {/* Keyboard shortcuts hint */}
        <div className="mt-2 flex items-center justify-center gap-4 text-[11px] text-slate-400 dark:text-slate-700">
          <span><kbd className="font-mono">Space</kbd> pause</span>
          <span><kbd className="font-mono">←</kbd><kbd className="font-mono">→</kbd> seek 10s</span>
          <span><kbd className="font-mono">F</kbd> fullscreen</span>
          <span>Default: <strong className="text-slate-500 dark:text-slate-600">2× speed</strong></span>
        </div>
      </div>
    </div>
  );
}
