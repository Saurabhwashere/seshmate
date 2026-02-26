'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AnalysisRun, Insight } from '@/lib/types';
import { Activity, AlertOctagon, ShieldAlert, Clock } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/utils';

interface MetricCardsProps {
  run: AnalysisRun | null;
  insights: Insight[];
  isLoading: boolean;
}

export function MetricCards({ run, insights, isLoading }: MetricCardsProps) {
  const criticalCount = insights.filter((i) => i.severity === 'critical').length;

  const cards = [
    {
      label: 'Sessions Analyzed',
      value: run ? run.sessions_analyzed.toLocaleString() : '—',
      icon: Activity,
      color: 'text-blue-500 dark:text-blue-400',
      bg: 'bg-blue-500/10',
      border: 'hover:border-blue-300 dark:hover:border-blue-500/30',
    },
    {
      label: 'Issues Found',
      value: run ? insights.length.toString() : '—',
      icon: AlertOctagon,
      color: 'text-orange-500 dark:text-orange-400',
      bg: 'bg-orange-500/10',
      border: 'hover:border-orange-300 dark:hover:border-orange-500/30',
    },
    {
      label: 'Critical Issues',
      value: run ? criticalCount.toString() : '—',
      icon: ShieldAlert,
      color: 'text-red-500 dark:text-red-400',
      bg: 'bg-red-500/10',
      border: 'hover:border-red-300 dark:hover:border-red-500/30',
    },
    {
      label: 'Last Run',
      value: run ? formatDistanceToNow(new Date(run.created_at)) : 'Never',
      icon: Clock,
      color: 'text-slate-500 dark:text-slate-400',
      bg: 'bg-slate-500/10',
      border: 'hover:border-slate-300 dark:hover:border-slate-600/50',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: i * 0.07, ease: 'easeOut' }}
        >
          <Card className={`bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-slate-200 dark:border-slate-800 transition-colors duration-200 ${card.border}`}>
            <CardContent className="p-5">
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-8 w-8 rounded-lg bg-slate-200 dark:bg-slate-800" />
                  <Skeleton className="h-7 w-16 bg-slate-200 dark:bg-slate-800" />
                  <Skeleton className="h-4 w-28 bg-slate-200 dark:bg-slate-800" />
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">{card.value}</div>
                    <div className="text-xs text-slate-500">{card.label}</div>
                  </div>
                  <div className={`p-2 rounded-lg ${card.bg}`}>
                    <card.icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
