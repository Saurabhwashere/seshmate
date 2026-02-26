import { InsightCategory } from '@/lib/types';
import { MousePointerClick, TrendingDown, AlertTriangle, HelpCircle, FlaskConical } from 'lucide-react';

interface CategoryIconProps {
  category: InsightCategory;
  className?: string;
}

const config: Record<InsightCategory, { icon: React.ElementType; label: string; color: string }> = {
  rage_click: {
    icon: MousePointerClick,
    label: 'Rage Click',
    color: 'text-red-400',
  },
  drop_off: {
    icon: TrendingDown,
    label: 'Drop-off',
    color: 'text-orange-400',
  },
  error: {
    icon: AlertTriangle,
    label: 'Error',
    color: 'text-red-500',
  },
  confusion: {
    icon: HelpCircle,
    label: 'Confusion',
    color: 'text-yellow-400',
  },
  ab_test: {
    icon: FlaskConical,
    label: 'A/B Test',
    color: 'text-blue-400',
  },
};

export function CategoryIcon({ category, className = '' }: CategoryIconProps) {
  const { icon: Icon, label, color } = config[category];
  return (
    <span className={`inline-flex items-center gap-1.5 ${color} ${className}`}>
      <Icon className="h-3.5 w-3.5" />
      <span className="text-xs">{label}</span>
    </span>
  );
}
