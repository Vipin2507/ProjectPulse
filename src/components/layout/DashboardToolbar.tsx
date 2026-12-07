'use client';

import Link from 'next/link';
import { Building2, LogOut } from 'lucide-react';
import { AsOnDatePicker } from '@/components/layout/AsOnDatePicker';
import { Logo } from '@/components/layout/Logo';
import { ProjectSwitcher } from '@/components/layout/ProjectSwitcher';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import { useAuth, useLogout } from '@/hooks/useAuth';
import { SHELL_WIDTH } from '@/lib/layout';
import { cn } from '@/lib/utils';

export function DashboardToolbar() {
  const { data: session } = useAuth();
  const logout = useLogout();
  const companyLabel =
    session?.company?.name?.trim() ||
    (session?.company?.id != null ? `Company #${session.company.id}` : null);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur-[12px]">
      <div
        className={cn(
          SHELL_WIDTH,
          'flex flex-col gap-2 px-3 py-2 sm:px-phi-3 lg:h-toolbar lg:flex-row lg:items-center lg:gap-phi-3 lg:px-8 lg:py-0 xl:px-10',
        )}
      >
        <div className="flex items-center gap-2">
          <Link
            href="/projects"
            className="flex min-w-0 shrink-0 items-center gap-2"
            aria-label="ProjectPulse home"
          >
            <Logo className="h-8 w-8 sm:h-9 sm:w-9" />
            <span className="text-sm font-semibold tracking-tight text-ink sm:text-base">
              ProjectPulse
            </span>
          </Link>

          {companyLabel ? (
            <div className="min-w-0 flex-1 truncate rounded-md bg-subtle px-2 py-1 text-[10px] text-ink-secondary sm:max-w-[160px] sm:text-micro lg:hidden">
              <span className="inline-flex max-w-full items-center gap-1">
                <Building2 className="h-3 w-3 shrink-0 text-brand-600" aria-hidden />
                <span className="truncate" title={companyLabel}>
                  {companyLabel}
                </span>
              </span>
            </div>
          ) : (
            <div className="flex-1 lg:hidden" />
          )}

          <div className="flex shrink-0 items-center gap-1 lg:hidden">
            <AsOnDatePicker compact />
            <ThemeToggle className="h-9 w-9" />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-ink-secondary"
              aria-label="Sign out"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <ProjectSwitcher className="min-w-0 flex-1" />
          <div className="hidden items-center gap-phi-2 lg:flex">
            {companyLabel ? (
              <div className="flex max-w-[220px] items-center gap-1.5 truncate rounded-lg border border-line bg-subtle px-2.5 py-1.5 text-micro text-ink-secondary">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-brand-600" aria-hidden />
                <span className="truncate" title={companyLabel}>
                  {companyLabel}
                </span>
              </div>
            ) : null}
            <AsOnDatePicker />
            <ThemeToggle />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-9 gap-1.5"
              disabled={logout.isPending}
              onClick={() => logout.mutate()}
            >
              <LogOut className="h-3.5 w-3.5" />
              {logout.isPending ? 'Signing out…' : 'Sign out'}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
