'use client';

import { MousePointerClick, TrendingDown, AlertTriangle, HelpCircle, FlaskConical, LayoutGrid } from 'lucide-react';
import { InsightCategory } from '@/lib/types';

interface FilterOption {
  label: string;
  value: InsightCategory | null;
  icon: React.ElementType;
  color: string;
  activeColor: string;
}

const FILTERS: FilterOption[] = [
  { label: 'All Issues',  value: null,         icon: LayoutGrid,        color: 'text-slate-500',  activeColor: 'bg-indigo-600 text-white border-indigo-500' },
  { label: 'Rage Clicks', value: 'rage_click', icon: MousePointerClick, color: 'text-red-500',    activeColor: 'bg-red-500/15 text-red-600 border-red-400/40 dark:text-red-300 dark:border-red-500/40' },
  { label: 'Drop-offs',   value: 'drop_off',   icon: TrendingDown,      color: 'text-orange-500', activeColor: 'bg-orange-500/15 text-orange-600 border-orange-400/40 dark:text-orange-300 dark:border-orange-500/40' },
  { label: 'Errors',      value: 'error',      icon: AlertTriangle,     color: 'text-red-600',    activeColor: 'bg-red-600/15 text-red-700 border-red-500/40 dark:text-red-300 dark:border-red-600/40' },
  { label: 'Confusion',   value: 'confusion',  icon: HelpCircle,        color: 'text-yellow-600', activeColor: 'bg-yellow-500/15 text-yellow-700 border-yellow-400/40 dark:text-yellow-300 dark:border-yellow-500/40' },
  { label: 'A/B Tests',   value: 'ab_test',    icon: FlaskConical,      color: 'text-blue-500',   activeColor: 'bg-blue-500/15 text-blue-600 border-blue-400/40 dark:text-blue-300 dark:border-blue-500/40' },
];

interface SmartFiltersProps {
  active: InsightCategory | null;
  onChange: (value: InsightCategory | null) => void;
  counts: Partial<Record<InsightCategory | 'all', number>>;
}

export function SmartFilters({ active, onChange, counts }: SmartFiltersProps) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
      <span className="shrink-0 text-xs text-slate-400 uppercase tracking-wider font-medium mr-1">
        Filter
      </span>
      {FILTERS.map((f) => {
        const isActive = active === f.value;
        const count = f.value === null ? (counts.all ?? 0) : (counts[f.value] ?? 0);
        return (
          <button
            key={String(f.value)}
            onClick={() => onChange(f.value)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
              isActive
                ? f.activeColor
                : 'border-slate-200 bg-white/60 text-slate-600 hover:border-slate-300 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <f.icon className={`h-3 w-3 ${isActive ? '' : f.color}`} />
            {f.label}
            {count > 0 && (
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-mono ${
                isActive ? 'bg-white/20' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
              }`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
