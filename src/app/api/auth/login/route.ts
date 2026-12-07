import { NextRequest, NextResponse } from 'next/server';
import { loginWithErp } from '@/lib/auth/login';
import { sessionCookieOptions } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  let body: { loginId?: string; password?: string } = {};
  try {
    body = (await request.json()) as { loginId?: string; password?: string };
  } catch {
    return NextResponse.json({ Success: false, Message: 'Invalid request body' }, { status: 400 });
  }

  try {
    const { session } = await loginWithErp(body.loginId ?? '', body.password ?? '');
    const response = NextResponse.json({
      Success: true,
      Message: 'Logged in',
      Data: {
        user: session.user,
        company: session.company,
        projectIds: session.projectIds,
      },
    });
    const cookie = sessionCookieOptions(session);
    response.cookies.set(cookie.name, cookie.value, {
      httpOnly: cookie.httpOnly,
      sameSite: cookie.sameSite,
      secure: cookie.secure,
      path: cookie.path,
      maxAge: cookie.maxAge,
    });
    return response;
  } catch (error) {
    return NextResponse.json(
      {
        Success: false,
        Message: error instanceof Error ? error.message : 'Login failed',
      },
      { status: 401 },
    );
  }
}
