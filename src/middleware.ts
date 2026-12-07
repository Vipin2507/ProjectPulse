import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, readSessionFromCookieValue } from '@/lib/auth/session-cookie';
import { DEFAULT_PROJECT_ID } from '@/lib/constants';

function isPublicPath(pathname: string): boolean {
  if (pathname === '/login') return true;
  if (pathname === '/api/auth/login' || pathname === '/api/auth/logout') return true;
  if (pathname.startsWith('/_next')) return true;
  if (pathname.startsWith('/favicon')) return true;
  if (pathname.match(/\.(png|jpg|jpeg|gif|svg|ico|webp|css|js|map)$/)) return true;
  return false;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = readSessionFromCookieValue(request.cookies.get(SESSION_COOKIE)?.value);
  const authed = Boolean(session);

  if (!authed && !isPublicPath(pathname)) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { Success: false, Message: 'Authentication required', Data: null },
        { status: 401 },
      );
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (authed && (pathname === '/login' || pathname === '/projects' || pathname === '/projects/')) {
    const projectId = session?.projectIds?.[0] ?? DEFAULT_PROJECT_ID;
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = `/projects/${projectId}`;
    dashboardUrl.search = '';
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
