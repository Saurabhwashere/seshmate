'use client';

import { BarChart3, ArrowRight } from 'lucide-react';

interface EmptyStateProps {
  onRunAnalysis: () => void;
  isLoading: boolean;
}

export function EmptyState({ onRunAnalysis, isLoading }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-100 border border-slate-200 dark:bg-slate-800 dark:border-slate-700">
        <BarChart3 className="h-10 w-10 text-slate-400" />
      </div>
      <h3 className="mb-2 text-xl font-semibold text-slate-900 dark:text-slate-100">No Analysis Yet</h3>
      <p className="mb-8 max-w-sm text-slate-500 text-sm leading-relaxed">
        Run your first analysis to discover the top UX issues ranked by business impact. SessionMate
        will fetch your PostHog data and use AI to surface what matters most.
      </p>
      <button
        onClick={onRunAnalysis}
        disabled={isLoading}
        className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Run First Analysis
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
