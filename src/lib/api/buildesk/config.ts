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
  for (const file of ['.env.local', '.env']) {
    try {
      const text = readFileSync(join(process.cwd(), file), 'utf8');
      const match = text.match(/^\s*BUILDESK_API_KEY\s*=\s*(.+)\s*$/m);
      const value = match?.[1]?.trim().replace(/^['"]|['"]$/g, '') || '';
      if (value) return value;
    } catch {
      // try next file
    }
  }
  return '';
}

/**
 * Prefer env / .env.local. Fallback keeps Render working when the dashboard
 * secret was never set (same Postman ApiKey already used in this project).
 */
export function buildeskApiKey(): string {
  const key =
    process.env.BUILDESK_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_BUILDESK_API_KEY?.trim() ||
    keyFromEnvFile() ||
    '1BEA8A30-1148-40F2-9616-5A14A97C6601';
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
