'use client';

import { MonthlyEmission } from '@/types';

type EmissionDetailTableProps = {
  data: MonthlyEmission[];
};

const COL_CONFIG = [
  { key: 'electricity', label: '전기', color: 'text-amber-400' },
  { key: 'material', label: '원소재', color: 'text-indigo-400' },
  { key: 'transport', label: '운송', color: 'text-sky-400' },
] as const;

export default function EmissionDetailTable({ data }: EmissionDetailTableProps) {
  if (data.length === 0) {
    return (
      <div className="bg-[#161b27] rounded-xl border border-[#252d3d] flex items-center justify-center h-32">
        <p className="text-zinc-500 text-sm">해당 기간의 배출 데이터가 없습니다</p>
      </div>
    );
  }

  const grandTotal = data.reduce(
    (sum, row) => sum + row.electricity + row.material + row.transport,
    0
  );

  return (
    <div className="bg-[#161b27] rounded-xl border border-[#252d3d] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#252d3d] text-zinc-400 text-left">
              <th className="px-4 py-3 font-medium">월</th>
              {COL_CONFIG.map(({ key, label, color }) => (
                <th key={key} className={`px-4 py-3 font-medium text-right ${color}`}>
                  {label} (kgCO₂e)
                </th>
              ))}
              <th className="px-4 py-3 font-medium text-right text-white">합계 (kgCO₂e)</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => {
              const total =
                Math.round((row.electricity + row.material + row.transport) * 100) / 100;
              return (
                <tr
                  key={row.month}
                  className="border-b border-[#252d3d] last:border-0 hover:bg-[#1e2433] transition-colors"
                >
                  <td className="px-4 py-3 text-zinc-300 font-medium">{row.month}</td>
                  {COL_CONFIG.map(({ key, color }) => (
                    <td key={key} className={`px-4 py-3 text-right ${color}`}>
                      {row[key] > 0 ? row[key].toLocaleString('ko-KR') : '-'}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right font-semibold text-white">
                    {total.toLocaleString('ko-KR')}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-[#252d3d] bg-[#1e2433]">
              <td className="px-4 py-3 text-zinc-400 font-medium">합계</td>
              {COL_CONFIG.map(({ key, color }) => {
                const colTotal = Math.round(
                  data.reduce((sum, row) => sum + row[key], 0) * 100
                ) / 100;
                return (
                  <td key={key} className={`px-4 py-3 text-right font-semibold ${color}`}>
                    {colTotal.toLocaleString('ko-KR')}
                  </td>
                );
              })}
              <td className="px-4 py-3 text-right font-bold text-white">
                {(Math.round(grandTotal * 100) / 100).toLocaleString('ko-KR')}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
