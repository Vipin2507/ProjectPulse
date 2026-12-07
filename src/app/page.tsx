import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { DEFAULT_PROJECT_ID } from '@/lib/constants';

export default function HomePage() {
  const session = getServerSession();
  if (!session) redirect('/login');
  const projectId = session.projectIds?.[0] ?? DEFAULT_PROJECT_ID;
  redirect(`/projects/${projectId}`);
}
