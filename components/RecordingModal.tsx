'use client';

import { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Play, Loader2, AlertCircle, ExternalLink } from 'lucide-react';

interface RecordingModalProps {
  sessionId: string;
  label?: string;
}

type EmbedState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; embedUrl: string }
  | { status: 'error'; message: string };

export function RecordingModal({ sessionId, label }: RecordingModalProps) {
  const [open, setOpen] = useState(false);
  const [embedState, setEmbedState] = useState<EmbedState>({ status: 'idle' });

  const handleOpen = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      setOpen(true);

      // Only fetch once per session ID
      if (embedState.status === 'ready' || embedState.status === 'loading') return;

      setEmbedState({ status: 'loading' });
      try {
        const res = await fetch(`/api/posthog/recording/${encodeURIComponent(sessionId)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load recording');
        setEmbedState({ status: 'ready', embedUrl: data.embedUrl });
      } catch (err) {
        setEmbedState({
          status: 'error',
          message: err instanceof Error ? err.message : 'Failed to load recording',
        });
      }
    },
    [sessionId, embedState.status]
  );

  return (
    <>
      <button
        onClick={handleOpen}
        className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-500/20 hover:text-indigo-200 transition-colors"
      >
        <Play className="h-3 w-3" />
        {label || 'Watch Recording'}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-5xl w-full bg-slate-900 border-slate-700 p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-3 border-b border-slate-800">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Play className="h-4 w-4 text-indigo-400" />
                Session Recording
              </DialogTitle>
              <a
                href={`https://us.posthog.com/project/${process.env.NEXT_PUBLIC_POSTHOG_PROJECT_ID}/replay/${sessionId}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Open in PostHog
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5 truncate">{sessionId}</p>
          </DialogHeader>

          <div className="w-full" style={{ height: '560px' }}>
            {embedState.status === 'idle' || embedState.status === 'loading' ? (
              <div className="flex h-full items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-slate-400">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span className="text-sm">Loading session player...</span>
                </div>
              </div>
            ) : embedState.status === 'error' ? (
              <div className="flex h-full items-center justify-center px-8">
                <div className="flex flex-col items-center gap-3 text-center">
                  <AlertCircle className="h-8 w-8 text-red-400" />
                  <p className="text-sm font-medium text-slate-200">Failed to load recording</p>
                  <p className="text-xs text-slate-500 max-w-sm">{embedState.message}</p>
                  <a
                    href={`https://us.posthog.com/project/${process.env.NEXT_PUBLIC_POSTHOG_PROJECT_ID}/replay/${sessionId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-slate-800 border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700 transition-colors"
                  >
                    Open directly in PostHog
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ) : (
              <iframe
                src={embedState.embedUrl}
                className="w-full h-full border-0"
                allowFullScreen
                allow="fullscreen"
                title={`Session recording ${sessionId}`}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
