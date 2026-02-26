'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Insight } from '@/lib/types';
import { SeverityBadge } from './SeverityBadge';
import { CategoryIcon } from './CategoryIcon';
import { SessionLinks } from './SessionLinks';
import { Skeleton } from '@/components/ui/skeleton';
import { ChevronDown, ChevronRight, Users, Lightbulb, TrendingUp, Play } from 'lucide-react';

interface InsightsTableProps {
  insights: Insight[];
  isLoading: boolean;
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i} className="border-b border-slate-800">
          <td className="px-4 py-4"><Skeleton className="h-4 w-4 bg-slate-800" /></td>
          <td className="px-4 py-4"><Skeleton className="h-5 w-16 bg-slate-800" /></td>
          <td className="px-4 py-4"><Skeleton className="h-4 w-24 bg-slate-800" /></td>
          <td className="px-4 py-4"><Skeleton className="h-4 w-48 bg-slate-800" /></td>
          <td className="px-4 py-4"><Skeleton className="h-4 w-12 bg-slate-800" /></td>
          <td className="px-4 py-4"><Skeleton className="h-4 w-16 bg-slate-800" /></td>
          <td className="px-4 py-4"><Skeleton className="h-4 w-28 bg-slate-800" /></td>
        </tr>
      ))}
    </>
  );
}

interface InsightRowProps {
  insight: Insight;
}

function InsightRow({ insight }: InsightRowProps) {
  const [expanded, setExpanded] = useState(false);
  const hasRecordings = insight.session_ids && insight.session_ids.length > 0;

  return (
    <>
      <tr
        className="border-b border-slate-800 hover:bg-slate-800/50 cursor-pointer transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <td className="px-4 py-4 w-10">
          <div className="flex items-center gap-1 text-slate-500">
            {expanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            <span className="text-xs font-mono text-slate-400">#{insight.rank}</span>
          </div>
        </td>
        <td className="px-4 py-4">
          <SeverityBadge severity={insight.severity} />
        </td>
        <td className="px-4 py-4">
          <CategoryIcon category={insight.category} />
        </td>
        <td className="px-4 py-4">
          <span className="text-sm font-medium text-slate-100">{insight.title}</span>
        </td>
        <td className="px-4 py-4">
          <span className="inline-flex items-center gap-1 text-sm text-slate-400">
            <Users className="h-3.5 w-3.5" />
            {insight.affected_sessions.toLocaleString()}
          </span>
        </td>
        <td className="px-4 py-4">
          {hasRecordings ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 text-xs font-medium text-indigo-300">
              <Play className="h-2.5 w-2.5" />
              {insight.session_ids.length} recording{insight.session_ids.length > 1 ? 's' : ''}
            </span>
          ) : (
            <span className="text-xs text-slate-600">—</span>
          )}
        </td>
        <td className="px-4 py-4">
          <span className="text-xs text-slate-400 line-clamp-1 max-w-[180px]">
            {insight.fix_suggestion}
          </span>
        </td>
      </tr>
      {expanded && (
        <tr className="bg-slate-800/30 border-b border-slate-800">
          <td colSpan={7} className="px-6 py-5">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Description
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed">{insight.description}</p>
                </div>
                {hasRecordings && (
                  <SessionLinks sessionIds={insight.session_ids} />
                )}
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Lightbulb className="h-3 w-3 text-yellow-400" />
                    Fix Suggestion
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed">{insight.fix_suggestion}</p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3 text-green-400" />
                    Impact Reasoning
                  </h4>
                  <p className="text-sm text-slate-300 leading-relaxed">{insight.impact_reasoning}</p>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export function InsightsTable({ insights, isLoading }: InsightsTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut', delay: 0.3 }}
      className="rounded-xl border border-slate-800 bg-slate-900/80 backdrop-blur-sm overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-slate-800">
        <h2 className="text-sm font-semibold text-slate-100">Top UX Issues</h2>
        <p className="text-xs text-slate-500 mt-0.5">Ranked by business impact · Click a row to expand · Watch session recordings directly in PostHog</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800">
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-10">#</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Severity</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Issue</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Sessions</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Recordings</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Fix</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <SkeletonRows />
            ) : (
              insights.map((insight) => (
                <InsightRow key={insight.id} insight={insight} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
