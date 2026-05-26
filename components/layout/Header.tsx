'use client';

import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';

const pageTitles: Record<string, string> = {
  '/': '대시보드',
  '/activities': '활동 데이터',
  '/emissions': '배출량',
  '/emission-factors': '배출계수',
};

export default function Header() {
  const pathname = usePathname();
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  const title = pageTitles[pathname] ?? '대시보드';

  return (
    <header className="flex items-center gap-4 h-14 px-6 bg-[#161b27] border-b border-[#252d3d] shrink-0">
      <button
        onClick={toggleSidebar}
        className="text-gray-400 hover:text-white transition-colors cursor-pointer"
        aria-label="사이드바 토글"
      >
        <Menu size={20} />
      </button>
      <h1 className="text-white font-semibold text-base">{title}</h1>
    </header>
  );
}
