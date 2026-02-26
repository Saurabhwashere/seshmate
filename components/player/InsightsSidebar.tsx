'use client';

import { useEffect, useState } from 'react';
import { Insight } from '@/lib/types';
import { SeverityBadge } from '@/components/SeverityBadge';
import { CategoryIcon } from '@/components/CategoryIcon';
import {
  Lightbulb, TrendingUp, Users, BarChart3, Terminal, Wifi, Loader2,
} from 'lucide-react';
import type { ConsoleLog, ConsoleLevel } from '@/app/api/posthog/session/[sessionId]/snapshots/route';
import type { WebVital, VitalRating } from '@/app/api/posthog/session/[sessionId]/vitals/route';

interface InsightsSidebarProps {
  insight: Insight | null;
  sessionId: string;
}

// ─── Impact Score ────────────────────────────────────────────────────────────

function ImpactScore({ insight }: { insight: Insight }) {
  const base = insight.severity === 'critical' ? 85 : insight.severity === 'high' ? 65 : 40;
  const score = Math.min(99, base + Math.floor(insight.affected_sessions / 10));
  const color = score >= 80 ? 'text-red-400' : score >= 60 ? 'text-orange-400' : 'text-yellow-400';
  const bar   = score >= 80 ? 'bg-red-500'  : score >= 60 ? 'bg-orange-500'  : 'bg-yellow-500';
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">Revenue Impact Score</span>
        <span className={`text-sm font-bold ${color}`}>{score}/100</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800">
        <div className={`h-1.5 rounded-full ${bar} transition-all`} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

// ─── Console Logs ────────────────────────────────────────────────────────────

const LEVEL_STYLES: Record<ConsoleLevel, { badge: string; text: string }> = {
  log:   { badge: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400', text: 'text-slate-700 dark:text-slate-300' },
  info:  { badge: 'bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',  text: 'text-slate-700 dark:text-slate-300' },
  debug: { badge: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400', text: 'text-slate-700 dark:text-slate-300' },
  warn:  { badge: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/15 dark:text-yellow-400', text: 'text-yellow-700 dark:text-yellow-300' },
  error: { badge: 'bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400',      text: 'text-red-700 dark:text-red-400' },
};

function formatRelative(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function ConsoleLogs({ sessionId }: { sessionId: string }) {
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/posthog/session/${encodeURIComponent(sessionId)}/snapshots`)
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <p className="text-[11px] text-slate-400 dark:text-slate-600 italic px-1">
        No console logs captured for this session.
      </p>
    );
  }

  const shown = logs.slice(0, 50); // cap at 50 entries in sidebar

  return (
    <div className="space-y-1 max-h-52 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 p-2">
      {shown.map((log, i) => {
        const styles = LEVEL_STYLES[log.level] ?? LEVEL_STYLES.log;
        return (
          <div key={i} className="flex items-start gap-2">
            <span className={`shrink-0 rounded px-1 py-0.5 font-mono text-[9px] uppercase ${styles.badge}`}>
              {log.level}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-[11px] break-all leading-snug ${styles.text}`}>
                {log.payload.join(' ')}
              </p>
              {log.trace.length > 0 && (
                <p className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-600 truncate">
                  {log.trace[0]}
                </p>
              )}
            </div>
            <span className="shrink-0 font-mono text-[10px] text-slate-400 dark:text-slate-600">
              {formatRelative(log.relativeSeconds)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Web Vitals ───────────────────────────────────────────────────────────────

const RATING_STYLES: Record<VitalRating, { dot: string; value: string }> = {
  'good':             { dot: 'bg-green-500',  value: 'text-green-600 dark:text-green-400' },
  'needs-improvement':{ dot: 'bg-yellow-500', value: 'text-yellow-600 dark:text-yellow-400' },
  'poor':             { dot: 'bg-red-500',    value: 'text-red-600 dark:text-red-400' },
};

const VITAL_FULL_NAME: Record<string, string> = {
  LCP: 'Largest Contentful Paint',
  FID: 'First Input Delay',
  CLS: 'Cumulative Layout Shift',
  TTFB: 'Time to First Byte',
  INP: 'Interaction to Next Paint',
};

function PerformancePanel({ sessionId }: { sessionId: string }) {
  const [vitals, setVitals] = useState<WebVital[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/posthog/session/${encodeURIComponent(sessionId)}/vitals`)
      .then((r) => r.json())
      .then((d) => setVitals(d.vitals ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [sessionId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
      </div>
    );
  }

  if (vitals.length === 0) {
    return (
      <p className="text-[11px] text-slate-400 dark:text-slate-600 italic px-1">
        No web vitals captured. Ensure PostHog web performance is enabled in your SDK.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {vitals.map((v) => {
        const styles = RATING_STYLES[v.rating];
        return (
          <div
            key={v.name}
            className="rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 px-3 py-2.5"
          >
            <div className="flex items-center gap-1.5 mb-1">
              <div className={`h-2 w-2 rounded-full shrink-0 ${styles.dot}`} />
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{v.name}</span>
            </div>
            <p className={`text-base font-bold leading-none ${styles.value}`}>{v.formatted}</p>
            <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-600 leading-tight">
              {VITAL_FULL_NAME[v.name] ?? v.name}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Main Sidebar ─────────────────────────────────────────────────────────────

export function InsightsSidebar({ insight, sessionId }: InsightsSidebarProps) {
  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
      <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">AI Insights</span>
      </div>

      {insight ? (
        <div className="flex flex-col gap-0 divide-y divide-slate-200/60 dark:divide-slate-800/60">
          {/* Issue header */}
          <div className="px-4 py-4 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <SeverityBadge severity={insight.severity} />
              <CategoryIcon category={insight.category} />
            </div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">{insight.title}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{insight.description}</p>
          </div>

          {/* Impact score */}
          <div className="px-4 py-4">
            <ImpactScore insight={insight} />
            <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
              <Users className="h-3.5 w-3.5" />
              <span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{insight.affected_sessions}</span> sessions affected
              </span>
            </div>
          </div>

          {/* Fix suggestion */}
          <div className="px-4 py-4 space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Lightbulb className="h-3 w-3 text-yellow-400" /> Fix Suggestion
            </h4>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{insight.fix_suggestion}</p>
          </div>

          {/* Impact reasoning */}
          <div className="px-4 py-4 space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <TrendingUp className="h-3 w-3 text-green-400" /> Why It Matters
            </h4>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{insight.impact_reasoning}</p>
          </div>

          {/* Console logs */}
          <div className="px-4 py-4 space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Terminal className="h-3 w-3 text-slate-400" /> Console Logs
            </h4>
            <ConsoleLogs sessionId={sessionId} />
          </div>

          {/* Performance */}
          <div className="px-4 py-4 space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Wifi className="h-3 w-3 text-blue-400" /> Performance
            </h4>
            <PerformancePanel sessionId={sessionId} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-0 divide-y divide-slate-200/60 dark:divide-slate-800/60">
          <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
            <BarChart3 className="h-8 w-8 text-slate-300 dark:text-slate-700 mb-3" />
            <p className="text-sm text-slate-500">No insight linked</p>
            <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">Navigate here from an issue card to see AI analysis</p>
          </div>

          {/* Still show console + perf even without linked insight */}
          <div className="px-4 py-4 space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Terminal className="h-3 w-3 text-slate-400" /> Console Logs
            </h4>
            <ConsoleLogs sessionId={sessionId} />
          </div>

          <div className="px-4 py-4 space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Wifi className="h-3 w-3 text-blue-400" /> Performance
            </h4>
            <PerformancePanel sessionId={sessionId} />
          </div>
        </div>
      )}
    </aside>
  );
}
