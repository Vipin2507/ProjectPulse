'use client';

import { useQuery } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';
import { ApiError } from '@/lib/api/client';
import type { ProjectStatus, ProjectSummary } from '@/types/project';

async function fetchCompanyProjects(): Promise<ProjectSummary[]> {
  const response = await fetch('/api/company/projects', { cache: 'no-store' });
  const body = (await response.json()) as {
    Success?: boolean;
    Message?: string;
    Data?: ProjectSummary[];
  };
  if (!response.ok || body.Success === false) {
    throw new ApiError(response.status || 500, body.Message || 'Unable to load company projects');
  }
  return body.Data ?? [];
}

export function useProjects(params: { status?: ProjectStatus; search?: string } = {}) {
  const isClient = useIsClient();
  return useQuery({
    queryKey: ['projects', 'company', params.status ?? 'all', params.search ?? ''],
    queryFn: async () => {
      let rows = await fetchCompanyProjects();
      if (params.status) rows = rows.filter((project) => project.status === params.status);
      const needle = params.search?.trim().toLowerCase();
      if (needle) {
        rows = rows.filter(
          (project) =>
            project.name.toLowerCase().includes(needle) ||
            project.city.toLowerCase().includes(needle),
        );
      }
      return rows;
    },
    staleTime: 5 * 60_000,
    retry: 1,
    enabled: isClient,
  });
}
