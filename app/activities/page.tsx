'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import ActivityTable from '@/components/activities/ActivityTable';
import ActivityForm from '@/components/activities/ActivityForm';
import NotePanel from '@/components/activities/NotePanel';
import Button from '@/components/ui/Button';
import { useActivities } from '@/hooks/useActivities';
import { useUIStore } from '@/store/uiStore';
import { deleteActivity } from '@/lib/api';
import { Activity, ActivityWithCO2e } from '@/types';

export default function ActivitiesPage() {
  const queryClient = useQueryClient();
  const { activitiesWithCO2e, isLoading, isError, refetch } = useActivities();
  const { addToast } = useUIStore();
  const [editTarget, setEditTarget] = useState<Activity | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [noteYearMonth, setNoteYearMonth] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: deleteActivity,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      addToast('활동 데이터가 삭제되었습니다.', 'success');
    },
    onError: (error: Error) => {
      addToast(error.message, 'error');
    },
  });

  function handleAdd() {
    setEditTarget(undefined);
    setIsFormOpen(true);
  }

  function handleEdit(activity: ActivityWithCO2e) {
    setEditTarget(activity);
    setIsFormOpen(true);
  }

  function handleNote(activity: ActivityWithCO2e) {
    setNoteYearMonth(activity.date.slice(0, 7));
  }

  function handleDelete(id: string) {
    deleteMutation.mutate(id);
  }

  function handleFormClose() {
    setIsFormOpen(false);
    setEditTarget(undefined);
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="h-10 w-32 bg-[#161b27] rounded animate-pulse" />
        <div className="bg-[#161b27] rounded-xl border border-[#252d3d] h-96 animate-pulse" />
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
    <>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">활동 데이터</h1>
            <p className="text-sm text-zinc-400 mt-0.5">
              총 {activitiesWithCO2e.length}개 항목
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={handleAdd}>
            <Plus size={14} />
            데이터 추가
          </Button>
        </div>

        <ActivityTable
          data={activitiesWithCO2e}
          deletingId={deleteMutation.isPending ? (deleteMutation.variables ?? null) : null}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onNote={handleNote}
        />
      </div>

      {isFormOpen && (
        <ActivityForm activity={editTarget} onClose={handleFormClose} />
      )}

      {noteYearMonth && (
        <NotePanel yearMonth={noteYearMonth} onClose={() => setNoteYearMonth(null)} />
      )}
    </>
  );
}
