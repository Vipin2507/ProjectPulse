'use client';

import Link from 'next/link';
import { AsOnDatePicker } from '@/components/layout/AsOnDatePicker';
import { Logo } from '@/components/layout/Logo';
import { ProjectSwitcher } from '@/components/layout/ProjectSwitcher';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { SHELL_WIDTH } from '@/lib/layout';
import { cn } from '@/lib/utils';

export function DashboardToolbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-[12px]">
      <div
        className={cn(
          SHELL_WIDTH,
          'flex min-h-toolbar flex-col justify-center gap-phi-2 px-phi-3 py-phi-2 sm:px-phi-4 lg:h-toolbar lg:flex-row lg:items-center lg:gap-phi-3 lg:px-8 lg:py-0 xl:px-10',
        )}
      >
        <div className="flex items-center justify-between gap-phi-3 lg:justify-start">
          <Link
            href="/projects"
            className="flex shrink-0 items-center gap-phi-2"
            aria-label="ProjectPulse home"
          >
            <Logo />
            <span className="text-base font-semibold tracking-tight text-ink">ProjectPulse</span>
          </Link>
          <div className="flex items-center gap-phi-1 lg:hidden">
            <AsOnDatePicker className="h-9 text-micro" />
            <ThemeToggle className="h-9 w-9" />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-phi-2 sm:flex-row sm:items-center">
          <ProjectSwitcher className="min-w-0 flex-1" />
          <div className="hidden items-center gap-phi-2 lg:flex">
            <AsOnDatePicker />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
