'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { BottomNav } from '@/components/layout/BottomNav';
import { DashboardToolbar } from '@/components/layout/DashboardToolbar';
import { SHELL_WIDTH } from '@/lib/layout';
import { currentProjectId } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/uiStore';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const setLastProjectId = useUiStore((state) => state.setLastProjectId);

  useEffect(() => {
    const projectId = currentProjectId(pathname);
    if (projectId) setLastProjectId(projectId);
  }, [pathname, setLastProjectId]);

  return (
    <div className="min-h-screen bg-page">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <DashboardToolbar />
      <main
        id="main"
        className={cn(
          SHELL_WIDTH,
          'flex-1 px-phi-3 py-phi-3 pb-24 sm:px-phi-4 sm:py-phi-4 lg:px-8 lg:pb-phi-4 xl:px-10',
        )}
      >
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
