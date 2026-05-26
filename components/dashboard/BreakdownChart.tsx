'use client';

import { memo } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ActivityType, TypeEmission } from '@/types';

type BreakdownChartProps = {
  data: TypeEmission[];
};

const COLORS: Record<ActivityType, string> = {
  electricity: '#f59e0b',
  material: '#6366f1',
  transport: '#0ea5e9',
};

const LABELS: Record<ActivityType, string> = {
  electricity: '전기',
  material: '원소재',
  transport: '운송',
};

const BreakdownChart = memo(function BreakdownChart({ data }: BreakdownChartProps) {
  if (data.length === 0) {
    return (
      <div className="bg-[#161b27] rounded-xl p-6 border border-[#252d3d] flex items-center justify-center h-64">
        <p className="text-zinc-500 text-sm">데이터가 없습니다</p>
      </div>
    );
  }

  const total = data.reduce((sum, d) => sum + d.total, 0);

  return (
    <div className="bg-[#161b27] rounded-xl p-6 border border-[#252d3d]">
      <h3 className="text-sm font-medium text-zinc-400 mb-4">유형별 비중</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="type"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
          >
            {data.map((entry) => (
              <Cell key={entry.type} fill={COLORS[entry.type]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e2433',
              border: '1px solid #252d3d',
              borderRadius: '8px',
            }}
            formatter={(value, name) => [
              `${value} kgCO₂e (${Math.round(((value as number) / total) * 100)}%)`,
              LABELS[(name as string) as ActivityType] ?? String(name),
            ]}
          />
          <Legend
            formatter={(value) => LABELS[value as ActivityType]}
            wrapperStyle={{ color: '#9ca3af', fontSize: 12 }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
});

export default BreakdownChart;
