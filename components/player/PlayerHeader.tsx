'use client';

import Link from 'next/link';
import { ArrowLeft, Shield, Calendar, ChevronRight } from 'lucide-react';
import { Insight } from '@/lib/types';

interface PlayerHeaderProps {
  sessionId: string;
  insight: Insight | null;
  sessionStart: string | null;
}

function formatDate(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function PlayerHeader({ sessionId, insight, sessionStart }: PlayerHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-950/90 backdrop-blur-sm px-4 z-20">
      {/* Left */}
      <div className="flex items-center gap-3 min-w-0">
        <Link
          href="/"
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 transition-colors text-sm shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          Dashboard
        </Link>
        <ChevronRight className="h-3 w-3 text-slate-300 dark:text-slate-700 shrink-0" />
        <span className="text-xs font-mono text-slate-500 truncate max-w-[160px]" title={sessionId}>
          {sessionId}
        </span>
        {sessionStart && (
          <>
            <ChevronRight className="h-3 w-3 text-slate-300 dark:text-slate-700 shrink-0" />
            <span className="flex items-center gap-1 text-xs text-slate-500 shrink-0">
              <Calendar className="h-3 w-3" />
              {formatDate(sessionStart)}
            </span>
          </>
        )}
      </div>

      {/* Center */}
      {insight && (
        <div className="hidden md:flex items-center gap-2 max-w-sm truncate">
          <span className="text-xs text-slate-500">Viewing issue:</span>
          <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">{insight.title}</span>
        </div>
      )}

      {/* Right */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-1 text-xs font-medium text-green-400">
          <Shield className="h-3 w-3" />
          Privacy masking ON
        </span>
      </div>
    </header>
  );
}
