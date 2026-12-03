'use client';

import { useQuery } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';
import { getProjectDetails, getProjectOverview } from '@/lib/api/projectService';

export function useProjectOverview(projectId: string, asOn: string) {
  const isClient = useIsClient();
  return useQuery({
    queryKey: ['project', projectId, 'overview', asOn],
    queryFn: () => getProjectOverview(projectId, asOn),
    staleTime: 60_000,
    retry: 1,
    enabled: isClient && Boolean(projectId),
  });
}

export function useProjectDetails(projectId: string) {
  const isClient = useIsClient();
  return useQuery({
    queryKey: ['project', projectId, 'details'],
    queryFn: () => getProjectDetails(projectId),
    staleTime: 60_000,
    retry: 1,
    enabled: isClient && Boolean(projectId),
  });
}
