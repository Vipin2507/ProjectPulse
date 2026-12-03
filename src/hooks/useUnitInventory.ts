'use client';

import { useQuery } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';
import { getUnitInventory } from '@/lib/api/projectService';

export function useUnitInventory(projectId: string, asOn: string) {
  const isClient = useIsClient();
  return useQuery({
    queryKey: ['project', projectId, 'units', asOn],
    queryFn: () => getUnitInventory(projectId, asOn),
    staleTime: 60_000,
    retry: 1,
    enabled: isClient && Boolean(projectId),
  });
}
