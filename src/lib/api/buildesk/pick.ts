export function asRecord(value: unknown): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Case-insensitive key lookup across common ERP naming styles. */
export function pick(source: Record<string, unknown> | null | undefined, ...keys: string[]): unknown {
  if (!source) return undefined;
  const entries = Object.entries(source);
  for (const key of keys) {
    const direct = source[key];
    if (direct !== undefined && direct !== null && direct !== '') return direct;
    const lower = key.toLowerCase();
    const match = entries.find(([k]) => k.toLowerCase() === lower);
    if (match && match[1] !== undefined && match[1] !== null && match[1] !== '') return match[1];
  }
  return undefined;
}

export function pickString(
  source: Record<string, unknown> | null | undefined,
  keys: string[],
  fallback = '',
): string {
  const value = pick(source, ...keys);
  if (value === undefined || value === null) return fallback;
  return String(value);
}

export function pickNumber(
  source: Record<string, unknown> | null | undefined,
  keys: string[],
  fallback = 0,
): number {
  const value = pick(source, ...keys);
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const cleaned = String(value).replace(/,/g, '').replace(/₹/g, '').trim();
  const match = cleaned.match(/-?\d+(\.\d+)?/);
  if (!match) return fallback;
  const n = Number(match[0]);
  return Number.isFinite(n) ? n : fallback;
}

export function unwrapDataRoot(data: unknown): Record<string, unknown> {
  if (Array.isArray(data)) {
    const first = data[0];
    return asRecord(first) ?? {};
  }
  return asRecord(data) ?? {};
}
