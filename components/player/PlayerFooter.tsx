'use client';

import { useState } from 'react';
import { Link2, Scissors, Tag, ExternalLink, Check } from 'lucide-react';

interface PlayerFooterProps {
  sessionId: string;
  insightTitle?: string;
}

const PROJECT_ID = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_ID || '';

export function PlayerFooter({ sessionId, insightTitle }: PlayerFooterProps) {
  const [copied, setCopied] = useState(false);
  const [tagged, setTagged] = useState(false);

  const posthogUrl = `https://us.posthog.com/project/${PROJECT_ID}/replay/${sessionId}`;
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  async function handleCopyLink() {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleTagIssue() {
    setTagged(true);
    setTimeout(() => setTagged(false), 2000);
  }

  return (
    <footer className="flex h-14 shrink-0 items-center justify-between border-t border-slate-200 bg-white/90 dark:border-slate-800 dark:bg-slate-950/90 backdrop-blur-sm px-4 z-20">
      {/* Left: session context */}
      <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400 dark:text-slate-600 font-mono min-w-0">
        <span className="truncate max-w-[200px]">{sessionId}</span>
        {insightTitle && (
          <>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span className="truncate max-w-[200px] text-slate-500">{insightTitle}</span>
          </>
        )}
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2 ml-auto">
        <button
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Link2 className="h-3.5 w-3.5" />}
          {copied ? 'Copied!' : 'Copy Link'}
        </button>

        <button
          onClick={handleTagIssue}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          {tagged ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Tag className="h-3.5 w-3.5" />}
          {tagged ? 'Tagged!' : 'Tag Issue'}
        </button>

        <button className="inline-flex items-center gap-1.5 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 transition-colors">
          <Scissors className="h-3.5 w-3.5" />
          Clip Moment
        </button>

        <a
          href={posthogUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          PostHog
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </footer>
  );
}
