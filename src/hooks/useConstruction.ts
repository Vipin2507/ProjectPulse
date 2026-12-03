'use client';

import { useQuery } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';
import { getConstructionProgress } from '@/lib/api/projectService';

export function useConstruction(projectId: string) {
  const isClient = useIsClient();
  return useQuery({
    queryKey: ['project', projectId, 'construction'],
    queryFn: () => getConstructionProgress(projectId),
    staleTime: 60_000,
    retry: 1,
    enabled: isClient && Boolean(projectId),
  });
}
