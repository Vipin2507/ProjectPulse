/**
 * Postman-style base URL:
 *   {{url}}/GetSalesDashboard?jsonData={"ProjectId":706}
 *
 * Set NEXT_PUBLIC_API_BASE_URL to the same value as {{url}}, e.g.
 *   https://buildeskerp.azurewebsites.net/api
 */
export function buildeskUrlBase(): string {
  const configured =
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    'https://buildeskerp.azurewebsites.net/api';
  const cleaned = configured.replace(/\/$/, '');
  // Accept either host or host/api from env.
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

export function buildeskRequestUrl(
  endpoint: string,
  jsonData: Record<string, unknown>,
): string {
  const path = endpoint.replace(/^\//, '');
  const params = new URLSearchParams({ jsonData: JSON.stringify(jsonData) });
  return `${buildeskUrlBase()}/${path}?${params.toString()}`;
}
