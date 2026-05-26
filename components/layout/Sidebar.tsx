'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, Leaf, Activity, BookOpen } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';

const navItems = [
  { href: '/', label: '대시보드', icon: BarChart2 },
  { href: '/activities', label: '활동 데이터', icon: Activity },
  { href: '/emissions', label: '배출량', icon: Leaf },
  { href: '/emission-factors', label: '배출계수', icon: BookOpen },
];

export default function Sidebar() {
  const pathname = usePathname();
  const isSidebarOpen = useUIStore((s) => s.isSidebarOpen);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <>
      {/* 모바일 backdrop — 사이드바 열릴 때 배경 어둡게 처리 */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      <aside
        className={`
          flex flex-col h-full bg-[#161b27] border-r border-[#252d3d]
          transition-all duration-200 shrink-0
          ${isSidebarOpen
            ? 'w-56 max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-50 max-md:h-full'
            : 'w-14 max-md:hidden'
          }
        `}
      >
        {/* 로고 */}
        <div className="flex items-center gap-2 px-4 py-5 border-b border-[#252d3d]">
          <span className="text-[#22c55e] text-xl font-bold shrink-0">◉</span>
          {isSidebarOpen && (
            <span className="text-white font-semibold text-sm truncate">HanaLoop PCF</span>
          )}
        </div>

        {/* 네비게이션 */}
        <nav className="flex flex-col gap-1 p-2 flex-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium
                  transition-colors
                  ${isActive
                    ? 'bg-[#1e2433] text-[#22c55e]'
                    : 'text-gray-400 hover:bg-[#1e2433] hover:text-white'
                  }
                `}
              >
                <Icon size={18} className="shrink-0" />
                {isSidebarOpen && <span className="truncate">{label}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
