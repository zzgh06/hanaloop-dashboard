'use client';

import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import Button from '@/components/ui/Button';
import { useUIStore } from '@/store/uiStore';

export default function ImportButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const { addToast } = useUIStore();

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/import', { method: 'POST', body: formData });
      const result = await res.json() as { inserted: number; errors: string[]; error?: string };

      if (!res.ok) {
        addToast(result.error ?? 'Excel 임포트 실패', 'error');
        return;
      }

      if (result.inserted > 0) {
        await queryClient.invalidateQueries({ queryKey: ['activities'] });
        addToast(`${result.inserted}개 활동 데이터가 추가되었습니다.`, 'success');
      }

      if (result.errors.length > 0) {
        addToast(`${result.errors.length}개 행을 건너뛰었습니다.`, 'error');
      }
    } catch {
      addToast('Excel 임포트 중 오류가 발생했습니다.', 'error');
    } finally {
      setIsLoading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={handleFileChange}
      />
      <Button
        variant="secondary"
        size="sm"
        loading={isLoading}
        onClick={() => inputRef.current?.click()}
      >
        <Upload size={14} />
        Excel 임포트
      </Button>
    </>
  );
}
