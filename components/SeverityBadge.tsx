import { InsightSeverity } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface SeverityBadgeProps {
  severity: InsightSeverity;
}

const config: Record<InsightSeverity, { label: string; className: string }> = {
  critical: {
    label: 'Critical',
    className: 'bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30',
  },
  high: {
    label: 'High',
    className: 'bg-orange-500/20 text-orange-400 border-orange-500/30 hover:bg-orange-500/30',
  },
  medium: {
    label: 'Medium',
    className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30',
  },
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const { label, className } = config[severity];
  return (
    <Badge variant="outline" className={`text-xs font-medium ${className}`}>
      {label}
    </Badge>
  );
}
