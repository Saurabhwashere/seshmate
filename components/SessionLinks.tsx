import { Play } from 'lucide-react';
import { RecordingModal } from './RecordingModal';

interface SessionLinksProps {
  sessionIds: string[];
}

export function SessionLinks({ sessionIds }: SessionLinksProps) {
  if (!sessionIds || sessionIds.length === 0) return null;

  return (
    <div>
      <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
        <Play className="h-3 w-3 text-indigo-400" />
        Session Recordings
      </h4>
      <div className="flex flex-wrap gap-2">
        {sessionIds.map((id, i) => (
          <RecordingModal
            key={id}
            sessionId={id}
            label={sessionIds.length > 1 ? `Watch Recording ${i + 1}` : 'Watch Recording'}
          />
        ))}
      </div>
    </div>
  );
}
