/**
 * Postman-style base URL:
 *   {{url}}/GetSalesDashboard?jsonData={"ProjectId":704,"ApiKey":"..."}
 */
export function buildeskUrlBase(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    'https://buildeskerp.azurewebsites.net/api';
  const cleaned = configured.replace(/\/$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

export function buildeskApiKey(): string {
  const key =
    process.env.BUILDESK_API_KEY?.trim() ||
    process.env.NEXT_PUBLIC_BUILDESK_API_KEY?.trim() ||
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
