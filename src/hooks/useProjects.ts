'use client';

import { useQuery } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';
import { getProjects } from '@/lib/api/projectService';
import type { ProjectStatus } from '@/types/project';

export function useProjects(params: { status?: ProjectStatus; search?: string } = {}) {
  const isClient = useIsClient();
  return useQuery({
    queryKey: ['projects', params.status ?? 'all', params.search ?? ''],
    queryFn: () => getProjects(params),
    staleTime: 5 * 60_000,
    retry: 1,
    enabled: isClient,
  });
}
