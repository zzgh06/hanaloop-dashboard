'use client';

import { memo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { MonthlyEmission } from '@/types';

type TrendChartProps = {
  data: MonthlyEmission[];
};

const COLORS = { electricity: '#f59e0b', material: '#6366f1', transport: '#0ea5e9' };
const LABELS = { electricity: '전기', material: '원소재', transport: '운송' };

const TrendChart = memo(function TrendChart({ data }: TrendChartProps) {
  if (data.length === 0) {
    return (
      <div className="bg-[#161b27] rounded-xl p-6 border border-[#252d3d] flex items-center justify-center h-64">
        <p className="text-zinc-500 text-sm">데이터가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="bg-[#161b27] rounded-xl p-6 border border-[#252d3d]">
      <h3 className="text-sm font-medium text-zinc-400 mb-4">월별 트렌드</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#252d3d" />
          <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 12 }} />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} unit=" kg" width={64} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#1e2433',
              border: '1px solid #252d3d',
              borderRadius: '8px',
            }}
            labelStyle={{ color: '#e5e7eb' }}
            formatter={(value, name) => [
              `${value} kgCO₂e`,
              LABELS[(name as string) as keyof typeof LABELS] ?? String(name),
            ]}
          />
          <Legend
            formatter={(value) => LABELS[value as keyof typeof LABELS]}
            wrapperStyle={{ color: '#9ca3af', fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="electricity"
            stroke={COLORS.electricity}
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="material"
            stroke={COLORS.material}
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line
            type="monotone"
            dataKey="transport"
            stroke={COLORS.transport}
            strokeWidth={2}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
});

export default TrendChart;
