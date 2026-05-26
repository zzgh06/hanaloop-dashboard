import { memo } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

type KpiCardProps = {
  title: string;
  value: string;
  unit?: string;
  change?: number | null;
  badge?: string;
};

const KpiCard = memo(function KpiCard({ title, value, unit, change, badge }: KpiCardProps) {
  const isIncrease = change !== null && change !== undefined && change >= 0;

  return (
    <div className="bg-[#161b27] rounded-xl p-6 flex flex-col gap-3 border border-[#252d3d]">
      <p className="text-sm text-zinc-400">{title}</p>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="text-[32px] font-bold leading-none">{value}</span>
        {unit && <span className="text-sm text-zinc-400">{unit}</span>}
      </div>
      {badge && <span className="text-sm text-zinc-300">{badge}</span>}
      {change !== null && change !== undefined && (
        <div
          className={`flex items-center gap-1 text-sm ${isIncrease ? 'text-[#ef4444]' : 'text-[#22c55e]'}`}
        >
          {isIncrease ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
          <span>
            {isIncrease ? '+' : ''}
            {change}% 전월 대비
          </span>
        </div>
      )}
    </div>
  );
});

export default KpiCard;
