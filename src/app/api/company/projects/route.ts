import { NextResponse } from 'next/server';
import { listCompanyProjects } from '@/lib/auth/companyProjects';
import { getServerSession, sessionCookieOptions } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json(
      { Success: false, Message: 'Please sign in with your ERP login.', Data: null },
      { status: 401 },
    );
  }

  try {
    const projects = await listCompanyProjects(session);
    const projectIds = projects.map((project) => project.id);
    const response = NextResponse.json({
      Success: true,
      Message: `${projects.length} project(s)`,
      Data: projects,
      Meta: {
        company: session.company,
        user: session.user,
      },
    });

    // Keep the session allow-list fresh for /api/buildesk project checks.
    if (
      projectIds.length &&
      (projectIds.length !== session.projectIds.length ||
        projectIds.some((id) => !session.projectIds.includes(id)))
    ) {
      const cookie = sessionCookieOptions({ ...session, projectIds });
      response.cookies.set(cookie.name, cookie.value, {
        httpOnly: cookie.httpOnly,
        sameSite: cookie.sameSite,
        secure: cookie.secure,
        path: cookie.path,
        maxAge: cookie.maxAge,
      });
    }

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        Success: false,
        Message: error instanceof Error ? error.message : 'Unable to load company projects',
        Data: null,
      },
      { status: 502 },
    );
  }
}
