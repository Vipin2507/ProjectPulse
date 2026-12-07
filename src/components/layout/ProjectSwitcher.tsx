'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Check, ChevronsUpDown, Loader2, RefreshCw, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useProjects } from '@/hooks/useProjects';
import { currentProjectId, replaceProjectId } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { ProjectSummary } from '@/types/project';

function matchesQuery(project: ProjectSummary, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return (
    project.name.toLowerCase().includes(needle) ||
    project.shortName.toLowerCase().includes(needle) ||
    project.city.toLowerCase().includes(needle) ||
    project.id.toLowerCase().includes(needle)
  );
}

export function ProjectSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const listId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const { data, isFetching, isError, isPending, refetch } = useProjects();
  const fromUrl = currentProjectId(pathname);
  const projects = useMemo(() => data ?? [], [data]);
  const current =
    (fromUrl && projects.some((project) => project.id === fromUrl) ? fromUrl : null) ??
    projects[0]?.id ??
    null;
  const currentProject = projects.find((project) => project.id === current) ?? null;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(
    () => projects.filter((project) => matchesQuery(project, query)),
    [projects, query],
  );

  useEffect(() => {
    if (!projects.length || !current) return;
    if (fromUrl && fromUrl !== current) {
      router.replace(replaceProjectId(pathname, current));
    }
  }, [fromUrl, current, pathname, projects.length, router]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      return;
    }
    const selectedIndex = filtered.findIndex((project) => project.id === current);
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    const timer = window.setTimeout(() => searchRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- reset when opened

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  function selectProject(projectId: string) {
    setOpen(false);
    if (projectId === current) return;
    const nextPath = fromUrl ? replaceProjectId(pathname, projectId) : `/projects/${projectId}`;
    router.push(nextPath);
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!filtered.length) return;
      setActiveIndex((index) => (index + 1) % filtered.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!filtered.length) return;
      setActiveIndex((index) => (index - 1 + filtered.length) % filtered.length);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const project = filtered[activeIndex];
      if (project) selectProject(project.id);
      return;
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className={cn('flex min-w-0 items-center gap-2', className)}>
      <Button
        type="button"
        variant="soft"
        size="icon"
        className="h-9 w-9 shrink-0 border border-brand-100 text-brand-600 sm:w-auto sm:px-3"
        disabled={isFetching}
        onClick={() => void refetch()}
        aria-label="Refresh company projects"
      >
        {isFetching ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <RefreshCw className="h-3.5 w-3.5" />
        )}
        <span className="hidden sm:inline">Fetch</span>
      </Button>

      {isError && !projects.length ? (
        <div className="h-9 min-w-0 flex-1 rounded-md border border-danger/30 bg-surface px-phi-2 text-micro leading-9 text-danger sm:h-10 sm:text-sm sm:leading-10">
          Could not load projects
        </div>
      ) : isPending && !projects.length ? (
        <div className="h-9 min-w-0 flex-1 animate-pulse rounded-md border border-line bg-subtle sm:h-10" />
      ) : !projects.length ? (
        <div className="h-9 min-w-0 flex-1 rounded-md border border-line bg-subtle px-phi-2 text-micro leading-9 text-ink-secondary sm:h-10 sm:text-sm sm:leading-10">
          No projects for your company
        </div>
      ) : (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-controls={listId}
              aria-label="Search and select project"
              className={cn(
                'flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border border-line bg-surface px-3 text-left text-sm text-ink',
                'transition-colors hover:border-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                'sm:h-10 lg:min-w-[280px] xl:min-w-[360px]',
              )}
            >
              <Search className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
              <span className="min-w-0 flex-1 truncate">
                {currentProject?.name ?? 'Select project'}
              </span>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden />
            </button>
          </PopoverTrigger>

          <PopoverContent
            align="start"
            sideOffset={6}
            className="w-[var(--radix-popover-trigger-width)] min-w-[min(100vw-1.5rem,20rem)] max-w-[calc(100vw-1rem)] overflow-hidden bg-surface p-0 sm:min-w-[22rem]"
            onOpenAutoFocus={(event) => event.preventDefault()}
          >
            <div className="border-b border-line p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <Input
                  ref={searchRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={onSearchKeyDown}
                  placeholder="Search by name, city, or ID…"
                  aria-label="Search projects"
                  aria-controls={listId}
                  aria-autocomplete="list"
                  className="h-11 border-line bg-subtle pl-9 pr-9 text-base md:h-10 md:text-sm"
                />
                {query ? (
                  <button
                    type="button"
                    className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-surface hover:text-ink"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery('');
                      searchRef.current?.focus();
                    }}
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            </div>

            <div
              id={listId}
              role="listbox"
              aria-label="Projects"
              className="max-h-[min(60vh,22rem)] overflow-y-auto overscroll-contain p-1"
            >
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-ink-muted">
                  No projects match “{query.trim()}”
                </p>
              ) : (
                filtered.map((project, index) => {
                  const selected = project.id === current;
                  const active = index === activeIndex;
                  return (
                    <button
                      key={project.id}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={cn(
                        'flex w-full items-start gap-2 rounded-md px-3 py-2.5 text-left transition-colors',
                        active && 'bg-brand-50',
                        selected && !active && 'bg-subtle',
                        !active && !selected && 'hover:bg-subtle',
                      )}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => selectProject(project.id)}
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                        {selected ? <Check className="h-4 w-4 text-brand-600" aria-hidden /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-ink">
                          {project.name}
                        </span>
                        <span className="mt-0.5 block truncate text-micro text-ink-muted">
                          {[project.city && project.city !== '—' ? project.city : null, `#${project.id}`]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="border-t border-line px-3 py-2 text-micro text-ink-muted">
              {filtered.length} of {projects.length} project{projects.length === 1 ? '' : 's'}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
