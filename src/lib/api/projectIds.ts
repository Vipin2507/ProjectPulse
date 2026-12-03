import { PROJECTS } from '@/lib/api/mock/projects';

/** Buildesk numeric id used by GetSalesDashboard. */
export function defaultBuildeskProjectId(): string {
  return process.env.NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID ?? '704';
}

/**
 * Mock catalog uses ids like `proj-a`. Live Buildesk uses numeric ids (e.g. 704).
 */
export function resolveMockProjectId(projectId: string): string {
  if (PROJECTS.some((project) => project.id === projectId)) return projectId;

  const buildeskId = defaultBuildeskProjectId();
  if (projectId === buildeskId || projectId === '704' || projectId === '706') return 'proj-a';

  try {
    const mapped = process.env.NEXT_PUBLIC_BUILDESK_PROJECT_MAP;
    if (mapped) {
      const map = JSON.parse(mapped) as Record<string, string | number>;
      const hit = Object.entries(map).find(([, value]) => String(value) === projectId);
      if (hit?.[0] && PROJECTS.some((project) => project.id === hit[0])) return hit[0];
    }
  } catch {
    // ignore
  }

  return projectId;
}
