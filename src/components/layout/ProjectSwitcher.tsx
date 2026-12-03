'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProjects } from '@/hooks/useProjects';
import { DEFAULT_PROJECT_ID } from '@/lib/constants';
import { currentProjectId, replaceProjectId } from '@/lib/routes';
import { cn } from '@/lib/utils';

export function ProjectSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isFetching, isError, refetch } = useProjects();
  const fromUrl = currentProjectId(pathname);
  const projects = data ?? [];
  const current =
    (fromUrl && projects.some((project) => project.id === fromUrl) ? fromUrl : null) ??
    projects[0]?.id ??
    DEFAULT_PROJECT_ID;

  useEffect(() => {
    if (!projects.length) return;
    if (fromUrl && fromUrl !== current) {
      router.replace(replaceProjectId(pathname, current));
    }
  }, [fromUrl, current, pathname, projects.length, router]);

  return (
    <div className={cn('flex min-w-0 items-center gap-phi-2', className)}>
      <Button
        type="button"
        variant="soft"
        size="sm"
        className="shrink-0 border border-brand-100 text-brand-600"
        disabled={isFetching}
        onClick={() => void refetch()}
        aria-label="Fetch all projects"
      >
        {isFetching ? (
          <Loader2 className="h-3.5 w-3.5 is-fetching" />
        ) : (
          <RefreshCw className="h-3.5 w-3.5 transition-transform duration-base ease-out-expo" />
        )}
        Fetch
      </Button>

      {isError && !projects.length ? (
        <div className="h-10 min-w-0 flex-1 rounded-md border border-danger/30 bg-surface px-phi-2 text-sm leading-10 text-danger">
          Could not load projects
        </div>
      ) : !projects.length ? (
        <div className="h-10 min-w-0 flex-1 animate-pulse rounded-md border border-line bg-subtle" />
      ) : (
        <Select
          value={current}
          onValueChange={(nextId) => {
            if (nextId === current) return;
            const nextPath = fromUrl
              ? replaceProjectId(pathname, nextId)
              : `/projects/${nextId}`;
            router.push(nextPath);
          }}
        >
          <SelectTrigger
            className="min-w-0 flex-1 border-line bg-surface focus:ring-2 focus:ring-brand-500 lg:min-w-[280px] xl:min-w-[360px]"
            aria-label="Select project"
          >
            <SelectValue placeholder="Select project" />
          </SelectTrigger>
          <SelectContent className="max-h-80">
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
