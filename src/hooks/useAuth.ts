'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useIsClient } from '@/hooks/useIsClient';

export interface AuthMe {
  user: { id: string; loginId: string; name: string; email: string };
  company: { id: string; name: string } | null;
  projectIds: string[];
  loggedInAt: string;
}

async function fetchMe(): Promise<AuthMe> {
  const response = await fetch('/api/auth/me', { cache: 'no-store' });
  const body = (await response.json()) as { Success?: boolean; Message?: string; Data?: AuthMe };
  if (!response.ok || !body.Success || !body.Data) {
    throw new Error(body.Message || 'Not authenticated');
  }
  return body.Data;
}

export function useAuthMe() {
  const isClient = useIsClient();
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchMe,
    enabled: isClient,
    staleTime: 60_000,
    retry: false,
  });
}

/** Alias used by chrome (toolbar) for the signed-in session. */
export function useAuth() {
  return useAuthMe();
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { loginId: string; password: string }) => {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const body = (await response.json()) as { Success?: boolean; Message?: string; Data?: unknown };
      if (!response.ok || body.Success === false) {
        throw new Error(body.Message || 'Login failed');
      }
      return body.Data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['auth'] });
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
    },
    onSuccess: () => {
      queryClient.clear();
      if (typeof window !== 'undefined') {
        window.location.assign('/login');
      }
    },
  });
}
