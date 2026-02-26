'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { AnalysisRun, Insight, AnalyzeResponse, InsightsResponse, InsightCategory } from '@/lib/types';
import { AnalysisHeader } from './AnalysisHeader';
import { MetricCards } from './MetricCards';
import { EmptyState } from './EmptyState';
import { IssueCard } from './IssueCard';
import { SmartFilters } from './SmartFilters';
import { GridBackground } from './GridBackground';
import { Sparkles } from 'lucide-react';

interface ConnectionStatus {
  ok: boolean;
  projectName?: string;
  error?: string;
  loading: boolean;
}

function AISummaryBar({ run, insights }: { run: AnalysisRun | null; insights: Insight[] }) {
  if (!run || insights.length === 0) return null;
  const critical = insights.filter((i) => i.severity === 'critical').length;
  const high = insights.filter((i) => i.severity === 'high').length;
  const withRecordings = insights.filter((i) => i.session_ids?.length > 0).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-center gap-3 rounded-xl border border-indigo-400/30 bg-indigo-50 dark:border-indigo-500/20 dark:bg-indigo-500/5 px-4 py-3"
    >
      <Sparkles className="h-4 w-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
      <p className="text-sm text-slate-700 dark:text-slate-300">
        AI found{' '}
        <span className="font-semibold text-slate-900 dark:text-white">{insights.length} issues</span>
        {critical > 0 && (
          <> · <span className="font-semibold text-red-600 dark:text-red-400">{critical} critical</span></>
        )}
        {high > 0 && (
          <> · <span className="font-semibold text-orange-600 dark:text-orange-400">{high} high</span></>
        )}
        {' · '}
        <span className="text-slate-500">{run.sessions_analyzed.toLocaleString()} sessions analyzed</span>
        {withRecordings > 0 && (
          <> · <span className="text-indigo-600 dark:text-indigo-400">{withRecordings} with recordings</span></>
        )}
      </p>
    </motion.div>
  );
}

export function Dashboard() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({ ok: false, loading: true });
  const [run, setRun] = useState<AnalysisRun | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<InsightCategory | null>(null);

  useEffect(() => {
    fetch('/api/posthog/test')
      .then((r) => r.json())
      .then((d) => setConnectionStatus({ ...d, loading: false }))
      .catch(() => setConnectionStatus({ ok: false, error: 'Network error', loading: false }));
  }, []);

  useEffect(() => {
    fetch('/api/insights')
      .then((r) => r.json())
      .then((d: InsightsResponse) => { setRun(d.run); setInsights(d.insights); })
      .catch(() => {})
      .finally(() => setInitialLoading(false));
  }, []);

  const handleRunAnalysis = useCallback(async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/analyze', { method: 'POST' });
      if (!res.ok) { const e = await res.json(); throw new Error(e.error || 'Analysis failed'); }
      const data: AnalyzeResponse = await res.json();
      setInsights(data.insights);
      const r2 = await fetch('/api/insights');
      const d2: InsightsResponse = await r2.json();
      setRun(d2.run); setInsights(d2.insights);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const filterCounts = useMemo(() => {
    const counts: Partial<Record<InsightCategory | 'all', number>> = { all: insights.length };
    for (const i of insights) counts[i.category] = (counts[i.category] ?? 0) + 1;
    return counts;
  }, [insights]);

  const filteredInsights = activeFilter
    ? insights.filter((i) => i.category === activeFilter)
    : insights;

  const hasData = run !== null && insights.length > 0;
  const showSkeleton = isAnalyzing || initialLoading;

  return (
    <GridBackground>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-5">
          <AnalysisHeader
            connectionStatus={connectionStatus}
            onRunAnalysis={handleRunAnalysis}
            isAnalyzing={isAnalyzing}
          />

          <div className="border-t border-slate-200 dark:border-slate-800/60" />

          {/* AI Summary */}
          {!showSkeleton && <AISummaryBar run={run} insights={insights} />}

          {/* Smart Filters */}
          {hasData && !showSkeleton && (
            <SmartFilters
              active={activeFilter}
              onChange={setActiveFilter}
              counts={filterCounts}
            />
          )}

          {/* Metric Cards */}
          <MetricCards run={run} insights={insights} isLoading={showSkeleton} />

          {/* Issue Cards or Empty State */}
          {!showSkeleton && !hasData ? (
            <EmptyState onRunAnalysis={handleRunAnalysis} isLoading={isAnalyzing} />
          ) : showSkeleton ? (
            <IssueCardsSkeleton />
          ) : filteredInsights.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-600">
              No issues match this filter.
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
            >
              {filteredInsights.map((insight, i) => (
                <IssueCard key={insight.id} insight={insight} index={i} />
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </GridBackground>
  );
}

function IssueCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="rounded-xl border-l-4 border-l-slate-300 dark:border-l-slate-700 border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 p-5 space-y-3 animate-pulse">
          <div className="flex gap-2">
            <div className="h-5 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-5 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
          </div>
          <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-3 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-8 w-full rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="flex justify-between pt-1">
            <div className="h-4 w-20 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-6 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
