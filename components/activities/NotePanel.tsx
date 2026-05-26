'use client';

import { useState } from 'react';
import { X, Send, Pencil, Check, XCircle } from 'lucide-react';
import { usePosts } from '@/hooks/usePosts';
import { useUIStore } from '@/store/uiStore';
import Button from '@/components/ui/Button';
import { Post } from '@/types';

const DEFAULT_COMPANY_ID = 'company-1';

type NotePanelProps = {
  yearMonth: string;
  onClose: () => void;
};

function NoteItem({
  post,
  onUpdate,
}: {
  post: Post;
  onUpdate: (id: string, data: Partial<Omit<Post, 'id'>>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [content, setContent] = useState(post.content);

  function handleSave() {
    onUpdate(post.id, { title, content });
    setEditing(false);
  }

  function handleCancel() {
    setTitle(post.title);
    setContent(post.content);
    setEditing(false);
  }

  const isOptimistic = post.id.startsWith('__optimistic__');

  return (
    <div
      className={`bg-[#1e2433] rounded-lg p-3 border border-[#252d3d] flex flex-col gap-2 ${
        isOptimistic ? 'opacity-60' : ''
      }`}
    >
      {editing ? (
        <>
          <input
            className="w-full bg-[#252d3d] rounded px-2 py-1 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#22c55e]"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="w-full bg-[#252d3d] rounded px-2 py-1 text-sm text-zinc-300 resize-none focus:outline-none focus:ring-1 focus:ring-[#22c55e]"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <button
              onClick={handleCancel}
              className="p-1 rounded text-zinc-400 hover:text-white transition-colors"
            >
              <XCircle size={14} />
            </button>
            <button
              onClick={handleSave}
              className="p-1 rounded text-[#22c55e] hover:text-green-400 transition-colors"
            >
              <Check size={14} />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-white">{post.title}</p>
            <button
              onClick={() => setEditing(true)}
              className="p-1 rounded text-zinc-500 hover:text-zinc-300 transition-colors shrink-0"
            >
              <Pencil size={12} />
            </button>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">{post.content}</p>
        </>
      )}
    </div>
  );
}

export default function NotePanel({ yearMonth, onClose }: NotePanelProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const { addToast } = useUIStore();

  const { data: posts = [], isLoading, createMutation, updateMutation } = usePosts(DEFAULT_COMPANY_ID);
  const monthPosts = posts.filter((p) => p.dateTime === yearMonth);

  function handleCreate() {
    if (!title.trim() || !content.trim()) return;
    createMutation.mutate(
      { title, content, resourceUid: DEFAULT_COMPANY_ID, dateTime: yearMonth },
      {
        onSuccess: () => {
          setTitle('');
          setContent('');
          addToast('메모가 저장되었습니다.', 'success');
        },
        onError: (err: Error) => {
          addToast(err.message, 'error');
        },
      }
    );
  }

  function handleUpdate(id: string, data: Partial<Omit<Post, 'id'>>) {
    updateMutation.mutate(
      { id, data },
      {
        onSuccess: () => addToast('메모가 수정되었습니다.', 'success'),
        onError: (err: Error) => addToast(err.message, 'error'),
      }
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative flex flex-col w-full max-w-sm bg-[#161b27] border-l border-[#252d3d] shadow-2xl h-full">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#252d3d]">
          <div>
            <h3 className="text-sm font-semibold">메모</h3>
            <p className="text-xs text-zinc-400 mt-0.5">{yearMonth}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded hover:bg-[#252d3d] text-zinc-400 hover:text-white transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* 노트 목록 */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => (
                <div key={i} className="h-20 bg-[#1e2433] rounded-lg animate-pulse" />
              ))}
            </div>
          ) : monthPosts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-zinc-500">
              <p className="text-sm">이 달의 메모가 없습니다</p>
              <p className="text-xs mt-1">아래에서 새 메모를 추가하세요</p>
            </div>
          ) : (
            monthPosts.map((post) => (
              <NoteItem key={post.id} post={post} onUpdate={handleUpdate} />
            ))
          )}
        </div>

        {/* 새 메모 입력 */}
        <div className="border-t border-[#252d3d] p-4 flex flex-col gap-2">
          <input
            className="w-full bg-[#1e2433] border border-[#252d3d] rounded-md px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#22c55e] focus:ring-1 focus:ring-[#22c55e]"
            placeholder="제목"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="w-full bg-[#1e2433] border border-[#252d3d] rounded-md px-3 py-2 text-sm text-white placeholder:text-zinc-500 resize-none focus:outline-none focus:border-[#22c55e] focus:ring-1 focus:ring-[#22c55e]"
            placeholder="메모 내용을 입력하세요..."
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <Button
            variant="primary"
            size="sm"
            onClick={handleCreate}
            loading={createMutation.isPending}
            disabled={!title.trim() || !content.trim()}
            className="self-end"
          >
            <Send size={13} />
            저장
          </Button>
        </div>
      </div>
    </div>
  );
}
