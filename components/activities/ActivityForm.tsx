'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X } from 'lucide-react';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { useUIStore } from '@/store/uiStore';
import { createActivity, updateActivity } from '@/lib/api';
import { Activity } from '@/types';

const schema = z.object({
  date: z.string().min(1, '날짜를 입력해 주세요'),
  activityTypeId: z.number().min(1, '활동 유형을 선택해 주세요'),
  description: z
    .string()
    .min(1, '설명을 입력해 주세요')
    .max(100, '설명은 100자 이내로 입력해 주세요'),
  quantity: z
    .union([z.number(), z.nan()])
    .refine((v) => typeof v === 'number' && !isNaN(v) && v > 0, '0보다 큰 숫자를 입력해 주세요'),
  unit: z.string().min(1),
});

type FormValues = z.infer<typeof schema>;

const UNIT_MAP: Record<number, string> = { 1: 'kWh', 2: 'kg', 3: 'km' };

const TYPE_OPTIONS = [
  { value: '1', label: '전기' },
  { value: '2', label: '원소재' },
  { value: '3', label: '운송' },
];

type ActivityFormProps = {
  activity?: Activity;
  onClose: () => void;
};

export default function ActivityForm({ activity, onClose }: ActivityFormProps) {
  const queryClient = useQueryClient();
  const { addToast } = useUIStore();
  const isEdit = !!activity;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      date: activity?.date ?? '',
      activityTypeId: activity?.activityTypeId ?? 0,
      description: activity?.description ?? '',
      quantity: activity?.quantity ?? undefined,
      unit: activity?.unit ?? '',
    },
  });

  const watchedTypeId = watch('activityTypeId');

  useEffect(() => {
    const unit = UNIT_MAP[Number(watchedTypeId)];
    if (unit) setValue('unit', unit);
  }, [watchedTypeId, setValue]);

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      isEdit
        ? updateActivity(activity.id, values)
        : createActivity(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      addToast(
        isEdit ? '활동 데이터가 수정되었습니다.' : '활동 데이터가 추가되었습니다.',
        'success'
      );
      onClose();
    },
    onError: (error: Error) => {
      addToast(error.message, 'error');
    },
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#161b27] border border-[#252d3d] rounded-xl w-full max-w-md mx-4 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base font-semibold">
            {isEdit ? '활동 데이터 수정' : '활동 데이터 추가'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[#252d3d] text-zinc-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit((v: FormValues) => mutation.mutate(v))} className="flex flex-col gap-4">
          <Input
            label="날짜"
            type="date"
            error={errors.date?.message}
            {...register('date')}
          />

          <Select
            label="활동 유형"
            options={TYPE_OPTIONS}
            value={String(watchedTypeId || '')}
            onChange={(v) => setValue('activityTypeId', Number(v), { shouldValidate: true })}
            placeholder="유형 선택"
            error={errors.activityTypeId?.message}
          />

          <Input
            label="설명"
            placeholder="예: 본사 전력 사용"
            maxLength={100}
            error={errors.description?.message}
            {...register('description')}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="활동량"
              type="number"
              step="any"
              min="0"
              placeholder="0"
              error={errors.quantity?.message}
              {...register('quantity', { valueAsNumber: true })}
            />
            <Input
              label="단위"
              readOnly
              className="opacity-60 cursor-not-allowed"
              {...register('unit')}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              취소
            </Button>
            <Button
              type="submit"
              variant="primary"
              className="flex-1"
              loading={mutation.isPending}
            >
              {isEdit ? '수정' : '추가'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
