import type { ProjectStatus } from '@/types/project';

/** Brand-centric chart tokens (CSS var references for Recharts fills). */
export const CHART = {
  brand: 'var(--primary-500)',
  brandStrong: 'var(--primary-600)',
  brandSoft: 'var(--primary-300)',
  brandMute: 'var(--primary-200)',
  success: 'var(--success-500)',
  warning: 'var(--warning-500)',
  danger: 'var(--error-500)',
  track: 'var(--bg-subtle)',
  muted: 'var(--text-muted)',
  grid: 'var(--border-subtle)',
  ink: 'var(--text-primary)',
} as const;

/** Deliberate primary tonal steps for donut slices (no rainbow). */
const BRAND_TONAL = [
  'var(--primary-600)',
  'var(--primary-500)',
  'var(--primary-400)',
  'var(--primary-300)',
  'var(--primary-700)',
  'var(--primary-200)',
  'var(--success-500)',
  'var(--warning-500)',
] as const;

/** Stable color for any unit/parking label from Buildesk — brand tonal system. */
export function chartColorFor(_label: string, index = 0): string {
  return BRAND_TONAL[Math.abs(index) % BRAND_TONAL.length] ?? CHART.brand;
}

export type StageTone = 'green' | 'blue' | 'orange' | 'grey';

export function stageTone(value: number): StageTone {
  if (value >= 100) return 'green';
  if (value >= 60) return 'blue';
  if (value >= 20) return 'orange';
  return 'grey';
}

export const PROJECT_FILTERS = ['All', 'Ongoing', 'Upcoming', 'Completed'] as const;
export type ProjectFilter = (typeof PROJECT_FILTERS)[number];

export const FILTER_TO_STATUS: Record<Exclude<ProjectFilter, 'All'>, ProjectStatus> = {
  Ongoing: 'Active',
  Upcoming: 'Planning',
  Completed: 'Completed',
};

export const DEFAULT_PROJECT_ID =
  process.env.NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID ?? '704';

export function projectBasePath(projectId: string): string {
  return `/projects/${projectId}`;
}

export function projectSectionPath(projectId: string, section: string): string {
  return `/projects/${projectId}/${section}`;
}
