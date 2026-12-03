'use client';

import Link from 'next/link';
import { AsOnDatePicker } from '@/components/layout/AsOnDatePicker';
import { Logo } from '@/components/layout/Logo';
import { ProjectSwitcher } from '@/components/layout/ProjectSwitcher';

export function DashboardToolbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-3 py-2.5 sm:px-4 lg:flex-row lg:items-center lg:gap-3 lg:px-6 lg:py-3">
        <div className="flex items-center justify-between gap-3 lg:justify-start">
          <Link href="/projects" className="flex items-center gap-2 shrink-0" aria-label="Buildesk home">
            <Logo />
            <span className="text-sm font-semibold text-ink sm:text-base">ProjectPulse</span>
          </Link>
          <div className="lg:hidden">
            <AsOnDatePicker className="h-9 text-xs" />
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
          <ProjectSwitcher className="min-w-0 flex-1" />
          <div className="hidden lg:block">
            <AsOnDatePicker />
          </div>
        </div>
      </div>
    </header>
  );
}
