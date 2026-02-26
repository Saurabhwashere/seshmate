'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Insight } from '@/lib/types';
import { SeverityBadge } from './SeverityBadge';
import { CategoryIcon } from './CategoryIcon';
import { Users, Play, Video } from 'lucide-react';

interface IssueCardProps {
  insight: Insight;
  index: number;
}

const LEFT_BORDER: Record<string, string> = {
  critical: 'border-l-red-500',
  high:     'border-l-orange-500',
  medium:   'border-l-yellow-500',
};

export function IssueCard({ insight, index }: IssueCardProps) {
  const primarySession = insight.session_ids?.[0];
  const playerHref = primarySession
    ? `/session/${encodeURIComponent(primarySession)}?insightId=${insight.id}`
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: 'easeOut' }}
      className={`group relative flex flex-col rounded-xl border-l-4 border border-slate-200 bg-white/80 backdrop-blur-sm hover:bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:bg-slate-900 dark:hover:border-slate-700 transition-all duration-200 overflow-hidden ${LEFT_BORDER[insight.severity]}`}
    >
      <div className="flex flex-col gap-3 p-5 flex-1">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <SeverityBadge severity={insight.severity} />
            <CategoryIcon category={insight.category} />
          </div>
          <span className="text-xs font-mono text-slate-400 dark:text-slate-600 shrink-0">#{insight.rank}</span>
        </div>

        {/* Title */}
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-black dark:group-hover:text-white transition-colors">
          {insight.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 flex-1">
          {insight.description}
        </p>

        {/* Fix suggestion preview */}
        <div className="rounded-lg bg-slate-100 dark:bg-slate-800/60 px-3 py-2">
          <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
            <span className="text-yellow-600 dark:text-yellow-400 font-medium">Fix: </span>
            {insight.fix_suggestion}
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-200/60 dark:border-slate-800/60 px-5 py-3">
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <Users className="h-3.5 w-3.5" />
          <span>
            <span className="font-medium text-slate-700 dark:text-slate-300">{insight.affected_sessions}</span> sessions
          </span>
        </span>

        <div className="flex items-center gap-2">
          {insight.session_ids?.length > 0 && (
            <span className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-600">
              <Video className="h-3 w-3" />
              {insight.session_ids.length}
            </span>
          )}
          {playerHref ? (
            <Link
              href={playerHref}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 transition-colors shadow-sm shadow-indigo-600/30"
            >
              <Play className="h-3 w-3" />
              Watch Session
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs text-slate-400 dark:text-slate-600 cursor-not-allowed">
              No recording
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
