import { redirect } from 'next/navigation';

const defaultProjectId =
  process.env.NEXT_PUBLIC_USE_MOCK === 'true'
    ? 'proj-a'
    : (process.env.NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID ?? '704');

export default function HomePage() {
  redirect(`/projects/${defaultProjectId}`);
}
