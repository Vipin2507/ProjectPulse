'use client';

import { useQuery } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';
import { getConstructionProgress } from '@/lib/api/projectService';
import { useUiStore } from '@/store/uiStore';

export function useConstruction(projectId: string) {
  const isClient = useIsClient();
  const asOn = useUiStore((state) => state.asOnDate);
  return useQuery({
    queryKey: ['project', projectId, 'construction', asOn],
    queryFn: () => getConstructionProgress(projectId, asOn),
    staleTime: 60_000,
    retry: 1,
    enabled: isClient && Boolean(projectId),
  });
}
