'use client';

import KpiCard from '@/components/dashboard/KpiCard';
import EmissionChart from '@/components/dashboard/EmissionChart';
import BreakdownChart from '@/components/dashboard/BreakdownChart';
import TrendChart from '@/components/dashboard/TrendChart';
import ErrorState from '@/components/ui/ErrorState';
import { useDashboard } from '@/hooks/useDashboard';
import { useEmissions } from '@/hooks/useEmissions';

function formatNumber(value: number): string {
  return value.toLocaleString('ko-KR');
}

export default function DashboardPage() {
  const {
    totalEmissions,
    maxEmissionType,
    currentMonthTotal,
    currentMonth,
    monthOverMonthChange,
    annualEmissions,
    isLoading,
    isError,
    refetch,
  } = useDashboard();

  const { monthlyData, typeData } = useEmissions();

  if (isError) {
    return <ErrorState onRetry={() => refetch()} />;
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-[#161b27] rounded-xl p-6 h-36 animate-pulse border border-[#252d3d]"
            />
          ))}
        </div>
        <div className="bg-[#161b27] rounded-xl p-6 h-72 animate-pulse border border-[#252d3d]" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="bg-[#161b27] rounded-xl p-6 h-72 animate-pulse border border-[#252d3d]" />
          <div className="bg-[#161b27] rounded-xl p-6 h-72 animate-pulse border border-[#252d3d]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="총 배출량"
          value={formatNumber(totalEmissions)}
          unit="kgCO₂e"
          change={monthOverMonthChange}
        />
        <KpiCard
          title="최대 배출 유형"
          value={maxEmissionType.label}
          badge={`전체의 ${maxEmissionType.percent}%`}
        />
        <KpiCard
          title={`이번 달 배출량 (${currentMonth})`}
          value={formatNumber(currentMonthTotal)}
          unit="kgCO₂e"
          change={monthOverMonthChange}
        />
        <KpiCard
          title="누적 연간 배출량"
          value={formatNumber(annualEmissions)}
          unit="kgCO₂e"
        />
      </div>

      <EmissionChart data={monthlyData} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <BreakdownChart data={typeData} />
        <TrendChart data={monthlyData} />
      </div>
    </div>
  );
}
