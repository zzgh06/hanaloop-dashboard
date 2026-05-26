'use client';

import { useEffect } from 'react';
import { ToastMessage } from '@/types';

interface ToastItemProps {
  toast: ToastMessage;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  return (
    <div
      className={`
        flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg text-sm font-medium
        border min-w-[280px] max-w-[400px]
        ${toast.type === 'success'
          ? 'bg-[#161b27] border-[#22c55e]/30 text-[#22c55e]'
          : 'bg-[#161b27] border-[#ef4444]/30 text-[#ef4444]'
        }
      `}
    >
      <span className="text-base">{toast.type === 'success' ? '✓' : '✕'}</span>
      <span className="text-gray-200">{toast.message}</span>
    </div>
  );
}

interface ToastProps {
  toasts: ToastMessage[];
  onRemove: (id: string) => void;
}

export default function Toast({ toasts, onRemove }: ToastProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}
