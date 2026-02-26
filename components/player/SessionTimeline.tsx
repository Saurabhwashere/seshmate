'use client';

import { useState } from 'react';
import {
  Globe, MousePointerClick, AlertTriangle, LogOut,
  MousePointer, FileText, Loader2,
} from 'lucide-react';
import { TimelineEvent } from '@/app/api/posthog/session/[sessionId]/events/route';

interface EventConfig {
  label: string;
  Icon: React.ElementType;
  color: string;
  bg: string;
}

const EVENT_CONFIG: Record<string, EventConfig> = {
  $pageview:    { label: 'Page View',   Icon: Globe,             color: 'text-blue-400',   bg: 'bg-blue-500/10' },
  $pageleave:   { label: 'Left Page',   Icon: LogOut,            color: 'text-slate-500',  bg: 'bg-slate-700/30' },
  $rageclick:   { label: 'Rage Click',  Icon: MousePointerClick, color: 'text-red-400',    bg: 'bg-red-500/10' },
  $exception:   { label: 'Error',       Icon: AlertTriangle,     color: 'text-red-500',    bg: 'bg-red-500/15' },
  $autocapture: { label: 'Click',       Icon: MousePointer,      color: 'text-slate-400',  bg: 'bg-slate-700/30' },
  default:      { label: 'Event',       Icon: FileText,          color: 'text-slate-400',  bg: 'bg-slate-700/30' },
};

function getConfig(event: string): EventConfig {
  return EVENT_CONFIG[event] ?? { ...EVENT_CONFIG.default, label: event.replace(/^\$/, '') };
}

function formatRelative(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface SessionTimelineProps {
  events: TimelineEvent[];
  isLoading: boolean;
  onSeek: (seconds: number) => void;
  activeSeconds: number | null;
}

const SPEED_OPTIONS = [0.5, 1, 1.5, 2, 3];

export function SessionTimeline({ events, isLoading, onSeek, activeSeconds }: SessionTimelineProps) {
  const [speed, setSpeed] = useState(2);
  const [filter, setFilter] = useState<string | null>(null);

  const filterOptions = [
    { label: 'All', value: null },
    { label: 'Rage', value: '$rageclick' },
    { label: 'Error', value: '$exception' },
    { label: 'Pages', value: '$pageview' },
  ];

  const visible = filter ? events.filter((e) => e.event === filter) : events;

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-slate-200 bg-white/60 dark:border-slate-800 dark:bg-slate-950/60 backdrop-blur-sm">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-3 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Timeline</span>
          <span className="text-xs text-slate-500">{visible.length} events</span>
        </div>

        {/* Speed control */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider w-10 shrink-0">Speed</span>
          <div className="flex gap-1">
            {SPEED_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                  speed === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>

        {/* Event type filter */}
        <div className="flex gap-1 flex-wrap">
          {filterOptions.map((opt) => (
            <button
              key={String(opt.value)}
              onClick={() => setFilter(opt.value)}
              className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
                filter === opt.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Events list */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-slate-400 dark:text-slate-600" />
          </div>
        ) : visible.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-slate-400 dark:text-slate-600">No events found</div>
        ) : (
          <div className="py-2">
            {visible.map((event, i) => {
              const cfg = getConfig(event.event);
              const isActive = activeSeconds !== null &&
                Math.abs(event.relativeSeconds - activeSeconds) < 3;
              return (
                <button
                  key={event.id + i}
                  onClick={() => onSeek(event.relativeSeconds)}
                  className={`w-full flex items-start gap-3 px-4 py-2.5 text-left transition-colors group ${
                    isActive
                      ? 'bg-indigo-600/15 border-l-2 border-indigo-500'
                      : 'border-l-2 border-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/50'
                  }`}
                >
                  {/* Time */}
                  <span className="font-mono text-[11px] text-slate-500 pt-0.5 w-9 shrink-0">
                    {formatRelative(event.relativeSeconds)}
                  </span>
                  {/* Icon */}
                  <div className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded ${cfg.bg}`}>
                    <cfg.Icon className={`h-3 w-3 ${cfg.color}`} />
                  </div>
                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</p>
                    {event.url && (
                      <p className="text-[11px] text-slate-400 dark:text-slate-600 truncate mt-0.5">{
                        event.url.replace(/^https?:\/\/[^/]+/, '')
                      }</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
