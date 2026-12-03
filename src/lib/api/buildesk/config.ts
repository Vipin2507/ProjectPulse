import 'server-only';
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Postman-style base URL:
 *   {{url}}/GetSalesDashboard?jsonData={"ProjectId":704,"ApiKey":"..."}
 *
 * Server-only — imported by the /api/buildesk proxy route.
 */
export function buildeskUrlBase(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    'https://buildeskerp.azurewebsites.net/api';
  const cleaned = configured.replace(/\/$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

function keyFromEnvFile(): string {
  try {
    const text = readFileSync(join(process.cwd(), '.env.local'), 'utf8');
    const match = text.match(/^\s*BUILDESK_API_KEY\s*=\s*(.+)\s*$/m);
    return match?.[1]?.trim().replace(/^['"]|['"]$/g, '') || '';
  } catch {
    return '';
  }
}

export function buildeskApiKey(): string {
  const key =
    process.env.BUILDESK_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_BUILDESK_API_KEY?.trim() ||
    keyFromEnvFile() ||
    '';
  if (!key) {
    throw new Error(
      'BUILDESK_API_KEY is missing. Set it in .env.local (same ApiKey used in Postman jsonData).',
    );
  }
  return key;
}

export function withApiKey(payload: Record<string, unknown> = {}): Record<string, unknown> {
  return { ...payload, ApiKey: buildeskApiKey() };
}

export function buildeskRequestUrl(
  endpoint: string,
  jsonData: Record<string, unknown>,
): string {
  const path = endpoint.replace(/^\//, '');
  const params = new URLSearchParams({ jsonData: JSON.stringify(withApiKey(jsonData)) });
  return `${buildeskUrlBase()}/${path}?${params.toString()}`;
}
