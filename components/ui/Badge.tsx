import { ActivityType } from '@/types';

interface BadgeProps {
  type: ActivityType;
}

const typeConfig: Record<ActivityType, { label: string; className: string }> = {
  electricity: {
    label: '전기',
    className: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
  },
  material: {
    label: '원소재',
    className: 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30',
  },
  transport: {
    label: '운송',
    className: 'bg-sky-500/20 text-sky-400 border border-sky-500/30',
  },
};

export default function Badge({ type }: BadgeProps) {
  const { label, className } = typeConfig[type];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}
