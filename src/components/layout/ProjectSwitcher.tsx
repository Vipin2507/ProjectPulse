'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProjects } from '@/hooks/useProjects';
import { DEFAULT_PROJECT_ID } from '@/lib/constants';
import { currentProjectId, replaceProjectId } from '@/lib/routes';
import { cn } from '@/lib/utils';

export function ProjectSwitcher({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useProjects();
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

  if (!projects.length) {
    return <div className={cn('h-10 animate-pulse rounded-lg border border-line bg-white', className)} />;
  }

  return (
    <Select
      value={current}
      onValueChange={(nextId) => {
        if (nextId !== current) router.push(replaceProjectId(pathname, nextId));
      }}
    >
      <SelectTrigger className={cn('w-[220px]', className)} aria-label="Select project">
        <SelectValue placeholder="Select project" />
      </SelectTrigger>
      <SelectContent>
        {projects.map((project) => (
          <SelectItem key={project.id} value={project.id}>
            {project.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
