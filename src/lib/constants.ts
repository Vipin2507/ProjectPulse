import type { ProjectStatus } from '@/types/project';

export const CHART = {
  brand: '#2563EB',
  success: '#16A34A',
  warning: '#F59E0B',
  danger: '#DC2626',
  purple: '#8B5CF6',
  track: '#E6EAF2',
  muted: '#6B7280',
  grid: '#EEF2F6',
  ink: '#111827',
} as const;

const PALETTE = [
  CHART.success,
  CHART.brand,
  CHART.purple,
  CHART.warning,
  CHART.danger,
  '#0EA5E9',
  '#14B8A6',
  '#F97316',
] as const;

/** Stable color for any unit/parking label from Buildesk. */
export function chartColorFor(label: string, index = 0): string {
  const key = label.toUpperCase().replace(/\s+/g, '');
  if (key.includes('2BHK')) return CHART.success;
  if (key.includes('3BHK')) return CHART.brand;
  if (key.includes('1BHK')) return CHART.purple;
  if (key.includes('4BHK')) return CHART.warning;
  if (key.includes('CAR')) return CHART.success;
  if (key.includes('TWO') || key.includes('2W') || key.includes('WHEELER')) return CHART.brand;
  if (key.includes('VISIT')) return CHART.warning;
  return PALETTE[Math.abs(index) % PALETTE.length] ?? CHART.brand;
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
  process.env.NEXT_PUBLIC_USE_MOCK === 'true'
    ? 'proj-a'
    : (process.env.NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID ?? '704');

export function projectBasePath(projectId: string): string {
  return `/projects/${projectId}`;
}

export function projectSectionPath(projectId: string, section: string): string {
  return `/projects/${projectId}/${section}`;
}
