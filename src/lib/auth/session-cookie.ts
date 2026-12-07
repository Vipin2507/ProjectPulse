import type { AuthSession } from '@/lib/auth/types';

export const SESSION_COOKIE = 'pp_session';
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12;

function toBase64Url(value: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(value, 'utf8').toString('base64url');
  }
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(value, 'base64url').toString('utf8');
  }
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  const pad = padded.length % 4 === 0 ? '' : '='.repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeSession(session: AuthSession): string {
  return toBase64Url(JSON.stringify(session));
}

export function decodeSession(value: string): AuthSession | null {
  try {
    const parsed = JSON.parse(fromBase64Url(value)) as AuthSession;
    if (!parsed?.user?.loginId) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function readSessionFromCookieValue(value: string | undefined): AuthSession | null {
  if (!value) return null;
  return decodeSession(value);
}
