import { ApiError } from '@/lib/api/client';
import { buildeskRequestUrl } from '@/lib/api/buildesk/config';
import type { BuildeskEnvelope } from '@/lib/api/buildesk/types';

/**
 * Calls: {{url}}/GetSalesDashboard?jsonData={"ProjectId":704,"ApiKey":"..."}
 * Browser → /api/buildesk (proxy injects ApiKey). Server → Buildesk directly.
 */
export async function buildeskGetEnvelope<T>(
  endpoint: string,
  jsonData: Record<string, unknown> = {},
  init?: RequestInit,
): Promise<BuildeskEnvelope<T>> {
  const path = endpoint.replace(/^\//, '');
  const params = new URLSearchParams({ jsonData: JSON.stringify(jsonData) });
  const url =
    typeof window !== 'undefined'
      ? `/api/buildesk/${path}?${params.toString()}`
      : buildeskRequestUrl(path, jsonData);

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

  if (envelope && typeof envelope === 'object' && 'Message' in envelope && !('Success' in envelope)) {
    throw new ApiError(response.status || 401, message || 'Authorization denied');
  }

  const successEnvelope = envelope as BuildeskEnvelope<T> | null;
  if (!successEnvelope || successEnvelope.Success === false) {
    throw new ApiError(response.status || 500, message || 'Buildesk returned no data');
  }

  return successEnvelope;
}

export async function buildeskGet<T>(
  endpoint: string,
  jsonData: Record<string, unknown> = {},
  init?: RequestInit,
): Promise<T> {
  const envelope = await buildeskGetEnvelope<T>(endpoint, jsonData, init);
  return envelope.Data;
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
  const n = Number(projectId);
  if (!Number.isFinite(n)) {
    throw new ApiError(400, `Invalid Buildesk ProjectId: ${projectId}`);
  }
  return n;
}
