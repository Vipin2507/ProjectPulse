'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';
import {
  getOutstandingAgeing,
  getOutstandingTopCustomers,
  getOutstandingUnitWise,
} from '@/lib/api/projectService';

export function useOutstanding(projectId: string, asOn: string, limit: number) {
  const isClient = useIsClient();
  const enabled = isClient && Boolean(projectId);
  const customers = useQuery({
    queryKey: ['project', projectId, 'outstanding', 'customers', asOn, limit],
    queryFn: () => getOutstandingTopCustomers(projectId, asOn, limit),
    staleTime: 60_000,
    retry: 1,
    placeholderData: keepPreviousData,
    enabled,
  });
  const units = useQuery({
    queryKey: ['project', projectId, 'outstanding', 'units', asOn],
    queryFn: () => getOutstandingUnitWise(projectId, asOn),
    staleTime: 60_000,
    retry: 1,
    enabled,
  });
  const ageing = useQuery({
    queryKey: ['project', projectId, 'outstanding', 'ageing', asOn],
    queryFn: () => getOutstandingAgeing(projectId, asOn),
    staleTime: 60_000,
    retry: 1,
    enabled,
  });
  return { customers, units, ageing };
}
