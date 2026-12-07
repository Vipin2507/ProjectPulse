import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = getServerSession();
  if (!session) {
    return NextResponse.json({ Success: false, Message: 'Not authenticated', Data: null }, { status: 401 });
  }
  return NextResponse.json({
    Success: true,
    Message: 'OK',
    Data: {
      user: session.user,
      company: session.company,
      projectIds: session.projectIds,
      loggedInAt: session.loggedInAt,
    },
  });
}
