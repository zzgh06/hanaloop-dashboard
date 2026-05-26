'use client';

import { RotateCcw } from 'lucide-react';
import EmissionChart from '@/components/dashboard/EmissionChart';
import EmissionDetailTable from '@/components/emissions/EmissionDetailTable';
import Button from '@/components/ui/Button';
import { useActivities } from '@/hooks/useActivities';
import { useEmissions } from '@/hooks/useEmissions';
import { useFilterStore } from '@/store/filterStore';
import { ActivityType } from '@/types';

const TYPE_OPTIONS: { value: ActivityType | ''; label: string }[] = [
  { value: '', label: '전체' },
  { value: 'electricity', label: '전기' },
  { value: 'material', label: '원소재' },
  { value: 'transport', label: '운송' },
];

const INPUT_CLASS =
  'rounded-md px-3 py-2 text-sm text-white bg-[#1e2433] border border-[#252d3d] focus:outline-none focus:border-[#22c55e] focus:ring-1 focus:ring-[#22c55e]';

export default function EmissionsPage() {
  const { monthlyData, filtered, isLoading, isError } = useEmissions();
  const { refetch } = useActivities();
  const { selectedType, dateRange, setType, setDateRange, resetFilters } = useFilterStore();

  const isFiltered = !!selectedType || !!dateRange;
  const totalCO2e = Math.round(
    filtered.reduce((sum, a) => sum + a.co2e, 0) * 100
  ) / 100;

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-16 bg-[#161b27] rounded-xl animate-pulse border border-[#252d3d]" />
        <div className="h-72 bg-[#161b27] rounded-xl animate-pulse border border-[#252d3d]" />
        <div className="h-48 bg-[#161b27] rounded-xl animate-pulse border border-[#252d3d]" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <p className="text-zinc-400">데이터를 불러오는 데 실패했습니다.</p>
        <Button variant="secondary" onClick={() => refetch()}>
          다시 시도
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* 헤더 */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-semibold">배출량 상세</h1>
          <p className="text-sm text-zinc-400 mt-0.5">
            {isFiltered ? '필터 적용됨 · ' : ''}
            총 {totalCO2e.toLocaleString('ko-KR')} kgCO₂e
          </p>
        </div>
        {isFiltered && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw size={13} />
            필터 초기화
          </Button>
        )}
      </div>

      {/* 필터 */}
      <div className="bg-[#161b27] rounded-xl border border-[#252d3d] p-4 flex flex-wrap gap-4 items-end">
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-400">기간 시작</label>
          <input
            type="date"
            className={INPUT_CLASS}
            value={dateRange?.from ?? ''}
            onChange={(e) =>
              setDateRange(
                e.target.value
                  ? { from: e.target.value, to: dateRange?.to ?? '9999-12-31' }
                  : dateRange?.to
                  ? { from: '0000-01-01', to: dateRange.to }
                  : null
              )
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-400">기간 종료</label>
          <input
            type="date"
            className={INPUT_CLASS}
            value={dateRange?.to === '9999-12-31' ? '' : (dateRange?.to ?? '')}
            onChange={(e) =>
              setDateRange(
                e.target.value
                  ? { from: dateRange?.from ?? '0000-01-01', to: e.target.value }
                  : dateRange?.from
                  ? { from: dateRange.from, to: '9999-12-31' }
                  : null
              )
            }
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-zinc-400">활동 유형</label>
          <select
            className={INPUT_CLASS}
            value={selectedType ?? ''}
            onChange={(e) => setType((e.target.value as ActivityType) || null)}
          >
            {TYPE_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value} className="bg-[#161b27]">
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 차트 */}
      <EmissionChart data={monthlyData} />

      {/* 상세 테이블 */}
      <EmissionDetailTable data={monthlyData} />
    </div>
  );
}
