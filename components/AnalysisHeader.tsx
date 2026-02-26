'use client';

import { motion } from 'framer-motion';
import { Loader2, Play, CheckCircle2, XCircle } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

interface ConnectionStatus {
  ok: boolean;
  projectName?: string;
  error?: string;
  loading: boolean;
}

interface AnalysisHeaderProps {
  connectionStatus: ConnectionStatus;
  onRunAnalysis: () => void;
  isAnalyzing: boolean;
}

export function AnalysisHeader({ connectionStatus, onRunAnalysis, isAnalyzing }: AnalysisHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      {/* Left: Wordmark */}
      <div>
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 shadow-lg shadow-indigo-600/30">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" stroke="currentColor" strokeWidth={2}>
              <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">SessionMate</span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">AI-powered UX issue detection</p>
      </div>

      {/* Center: Connection Status */}
      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 backdrop-blur-sm px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/80">
        {connectionStatus.loading ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />
            <span className="text-xs text-slate-500">Connecting to PostHog...</span>
          </>
        ) : connectionStatus.ok ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
            <span className="text-xs text-slate-700 dark:text-slate-300">
              PostHog{connectionStatus.projectName ? ` · ${connectionStatus.projectName}` : ''}
            </span>
          </>
        ) : (
          <>
            <XCircle className="h-3.5 w-3.5 text-red-500" />
            <span className="text-xs text-red-500">
              {connectionStatus.error || 'PostHog connection failed'}
            </span>
          </>
        )}
      </div>

      {/* Right: Theme toggle + Run Analysis Button */}
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <motion.button
          onClick={onRunAnalysis}
          disabled={isAnalyzing || !connectionStatus.ok}
          whileHover={!isAnalyzing && connectionStatus.ok ? {
            scale: 1.04,
            y: -2,
            boxShadow: '0 20px 40px -12px rgba(99, 102, 241, 0.5)',
          } : {}}
          whileTap={!isAnalyzing && connectionStatus.ok ? { scale: 0.97, y: 0 } : {}}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-indigo-600/25 border-2 border-transparent"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              Run Analysis
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}
