import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';

export default function HomePage() {
  const session = getServerSession();
  redirect(session ? '/projects' : '/login');
}
