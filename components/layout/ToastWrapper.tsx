'use client';

import Toast from '@/components/ui/Toast';
import { useUIStore } from '@/store/uiStore';

export default function ToastWrapper() {
  const toasts = useUIStore((s) => s.toasts);
  const removeToast = useUIStore((s) => s.removeToast);
  return <Toast toasts={toasts} onRemove={removeToast} />;
}
