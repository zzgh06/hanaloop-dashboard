'use client';

import { memo, useState } from 'react';
import { Pencil, Trash2, StickyNote, ChevronLeft, ChevronRight } from 'lucide-react';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { ActivityWithCO2e } from '@/types';

const PAGE_SIZE = 10;

type ActivityTableProps = {
  data: ActivityWithCO2e[];
  deletingId: string | null;
  onEdit: (activity: ActivityWithCO2e) => void;
  onDelete: (id: string) => void;
  onNote: (activity: ActivityWithCO2e) => void;
};

const ActivityTable = memo(function ActivityTable({
  data,
  deletingId,
  onEdit,
  onDelete,
  onNote,
}: ActivityTableProps) {
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = data.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  if (data.length === 0) {
    return (
      <div className="bg-[#161b27] rounded-xl border border-[#252d3d] flex items-center justify-center h-48">
        <p className="text-zinc-500 text-sm">활동 데이터가 없습니다</p>
      </div>
    );
  }

  return (
    <div className="bg-[#161b27] rounded-xl border border-[#252d3d] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#252d3d] text-zinc-400 text-left">
              <th className="px-4 py-3 font-medium">날짜</th>
              <th className="px-4 py-3 font-medium">유형</th>
              <th className="px-4 py-3 font-medium">설명</th>
              <th className="px-4 py-3 font-medium text-right">활동량</th>
              <th className="px-4 py-3 font-medium">단위</th>
              <th className="px-4 py-3 font-medium text-right">CO₂e (kg)</th>
              <th className="px-4 py-3 font-medium text-right">배출계수</th>
              <th className="px-4 py-3 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {paged.map((activity) => (
              <tr
                key={activity.id}
                className="border-b border-[#252d3d] last:border-0 hover:bg-[#1e2433] transition-colors"
              >
                <td className="px-4 py-3 text-zinc-300 whitespace-nowrap">{activity.date}</td>
                <td className="px-4 py-3">
                  {activity.activityType && <Badge type={activity.activityType} />}
                </td>
                <td className="px-4 py-3 text-zinc-300 max-w-[200px] truncate">
                  {activity.description}
                </td>
                <td className="px-4 py-3 text-right text-zinc-300">
                  {activity.quantity.toLocaleString('ko-KR')}
                </td>
                <td className="px-4 py-3 text-zinc-400">{activity.unit}</td>
                <td className="px-4 py-3 text-right font-medium text-white">
                  {activity.co2e.toLocaleString('ko-KR')}
                </td>
                <td className="px-4 py-3 text-right text-zinc-400 text-xs">
                  {activity.factor}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onNote(activity)}
                      className="p-1.5 rounded hover:bg-[#252d3d] text-zinc-400 hover:text-amber-400 transition-colors"
                      title="메모"
                    >
                      <StickyNote size={14} />
                    </button>
                    <button
                      onClick={() => onEdit(activity)}
                      className="p-1.5 rounded hover:bg-[#252d3d] text-zinc-400 hover:text-white transition-colors"
                      title="수정"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => onDelete(activity.id)}
                      disabled={deletingId === activity.id}
                      className="p-1.5 rounded hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors disabled:opacity-50"
                      title="삭제"
                    >
                      {deletingId === activity.id ? (
                        <span className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin inline-block" />
                      ) : (
                        <Trash2 size={14} />
                      )}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-[#252d3d]">
          <span className="text-xs text-zinc-500">
            {data.length}개 중 {(safePage - 1) * PAGE_SIZE + 1}–
            {Math.min(safePage * PAGE_SIZE, data.length)}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
            >
              <ChevronLeft size={14} />
            </Button>
            <span className="text-xs text-zinc-400 px-2">
              {safePage} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
            >
              <ChevronRight size={14} />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
});

export default ActivityTable;
