'use client';

import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { useEmissionFactors } from '@/hooks/useEmissionFactors';
import { ActivityType, EmissionFactor } from '@/types';

const TYPE_LABEL: Record<number, { label: string; type: ActivityType }> = {
  1: { label: '전기', type: 'electricity' },
  2: { label: '원소재', type: 'material' },
  3: { label: '운송', type: 'transport' },
};

const TYPE_COLOR: Record<ActivityType, string> = {
  electricity: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  material: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
  transport: 'bg-sky-500/20 text-sky-400 border-sky-500/30',
};

const SCOPE_LABEL: Record<number, string> = {
  1: 'Scope 2',
  2: 'Scope 3',
  3: 'Scope 3',
};

function StatusBadge({ factor }: { factor: EmissionFactor }) {
  if (factor.validTo === null) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/30">
        <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
        현재 유효
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-700/40 text-zinc-400 border border-zinc-700/50">
      {factor.validTo} 만료
    </span>
  );
}

export default function EmissionFactorsPage() {
  const { data: factors = [], isLoading, isError, refetch, currentFactors } = useEmissionFactors();

  const sorted = [...factors].sort((a, b) => {
    if (a.activityTypeId !== b.activityTypeId) return a.activityTypeId - b.activityTypeId;
    return b.version - a.version;
  });

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-8 w-48 bg-[#161b27] rounded animate-pulse" />
        <div className="bg-[#161b27] rounded-xl border border-[#252d3d] h-64 animate-pulse" />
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
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">배출계수</h1>
        <p className="text-sm text-zinc-400 mt-0.5">
          현재 유효 {currentFactors.length}종 · 전체 {factors.length}개 버전 · 읽기 전용
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-[#161b27] rounded-xl border border-[#252d3d]">
          <EmptyState message="배출계수 데이터가 없습니다." />
        </div>
      ) : (
      <div className="bg-[#161b27] rounded-xl border border-[#252d3d] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#252d3d] text-zinc-400 text-left">
                <th className="px-4 py-3 font-medium">유형</th>
                <th className="px-4 py-3 font-medium">설명</th>
                <th className="px-4 py-3 font-medium text-right">배출계수</th>
                <th className="px-4 py-3 font-medium">단위</th>
                <th className="px-4 py-3 font-medium text-center">GHG Scope</th>
                <th className="px-4 py-3 font-medium text-center">버전</th>
                <th className="px-4 py-3 font-medium">유효 시작일</th>
                <th className="px-4 py-3 font-medium">상태</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((factor) => {
                const typeInfo = TYPE_LABEL[factor.activityTypeId];
                const typeColor = typeInfo ? TYPE_COLOR[typeInfo.type] : '';
                const isExpired = factor.validTo !== null;

                return (
                  <tr
                    key={factor.id}
                    className={`border-b border-[#252d3d] last:border-0 transition-colors ${
                      isExpired ? 'opacity-50' : 'hover:bg-[#1e2433]'
                    }`}
                  >
                    <td className="px-4 py-3">
                      {typeInfo && (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${typeColor}`}
                        >
                          {typeInfo.label}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-zinc-300">{factor.description}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-white">
                      {factor.factor}
                    </td>
                    <td className="px-4 py-3 text-zinc-400 font-mono text-xs">
                      {factor.unit}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs text-zinc-400">
                        {SCOPE_LABEL[factor.activityTypeId] ?? '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-mono text-zinc-400">
                        v{factor.version}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-400 text-xs">{factor.validFrom}</td>
                    <td className="px-4 py-3">
                      <StatusBadge factor={factor} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
}
