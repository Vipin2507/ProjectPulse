import { ApiError } from '@/lib/api/client';
import type { BuildeskEnvelope } from '@/lib/api/buildesk/types';

function apiBase(): string {
  // Prefer same-origin proxy so server-side auth tokens stay private.
  if (typeof window !== 'undefined') return '/api/buildesk';
  const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'https://buildeskerp.azurewebsites.net';
  return `${base.replace(/\/$/, '')}/api`;
}

export function buildeskJsonData(payload: Record<string, unknown>): string {
  return JSON.stringify(payload);
}

export async function buildeskGet<T>(
  endpoint: string,
  jsonData: Record<string, unknown>,
  init?: RequestInit,
): Promise<T> {
  const params = new URLSearchParams({ jsonData: buildeskJsonData(jsonData) });
  const url = `${apiBase()}/${endpoint.replace(/^\//, '')}?${params.toString()}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...(init?.headers ?? {}),
      },
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(0, 'Network request failed');
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const envelope = body as BuildeskEnvelope<T> | { Message?: string } | null;
  const message =
    envelope && typeof envelope === 'object' && 'Message' in envelope
      ? envelope.Message || undefined
      : undefined;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      message || response.statusText || 'Buildesk request failed',
    );
  }

  // Some endpoints return a bare 401 body without the Success envelope.
  if (envelope && typeof envelope === 'object' && 'Message' in envelope && !('Success' in envelope)) {
    throw new ApiError(response.status || 401, message || 'Authorization denied');
  }

  const successEnvelope = envelope as BuildeskEnvelope<T> | null;
  if (!successEnvelope || successEnvelope.Success === false) {
    throw new ApiError(response.status || 500, message || 'Buildesk returned no data');
  }

  return successEnvelope.Data;
}

export function toNumericProjectId(projectId: string): number {
  const mapped = process.env.NEXT_PUBLIC_BUILDESK_PROJECT_MAP;
  if (mapped) {
    try {
      const map = JSON.parse(mapped) as Record<string, number | string>;
      const value = map[projectId];
      if (value !== undefined) return Number(value);
    } catch {
      // ignore malformed map
    }
  }
  if (projectId === 'proj-a') {
    return Number(process.env.NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID ?? 706);
  }
  const n = Number(projectId);
  if (!Number.isFinite(n)) {
    throw new ApiError(400, `Invalid Buildesk ProjectId: ${projectId}`);
  }
  return n;
}
