import { Inbox } from 'lucide-react';

type EmptyStateProps = {
  message?: string;
};

export default function EmptyState({ message = '데이터가 없습니다.' }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <Inbox size={32} className="text-zinc-600" />
      <p className="text-zinc-500 text-sm">{message}</p>
    </div>
  );
}
