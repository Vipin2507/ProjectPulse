import { cookies } from 'next/headers';
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  encodeSession,
  readSessionFromCookieValue,
} from '@/lib/auth/session-cookie';
import type { AuthSession } from '@/lib/auth/types';

export { SESSION_COOKIE, readSessionFromCookieValue } from '@/lib/auth/session-cookie';

export function getServerSession(): AuthSession | null {
  const jar = cookies();
  return readSessionFromCookieValue(jar.get(SESSION_COOKIE)?.value);
}

export function sessionCookieOptions(session: AuthSession) {
  return {
    name: SESSION_COOKIE,
    value: encodeSession(session),
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export function clearSessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}
