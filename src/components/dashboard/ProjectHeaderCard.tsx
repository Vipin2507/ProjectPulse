import Image from 'next/image';
import { Building2 } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card } from '@/components/ui/card';
import { formatIndianNumber, formatMonthYear } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ProjectDetails } from '@/types/project';

function Meta({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'min-w-0 px-phi-2 first:pl-0 last:pr-0 xl:border-r xl:border-line xl:last:border-r-0',
        className,
      )}
    >
      <p className="text-micro text-ink-muted">{label}</p>
      <p className="break-words text-base font-semibold tabular-nums text-ink">{value}</p>
    </div>
  );
}

export function ProjectHeaderCard({ project }: { project: ProjectDetails }) {
  return (
    <Card className="flex flex-col gap-phi-3 p-phi-3 sm:flex-row sm:items-center">
      <div className="relative flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-md border border-brand-100 bg-brand-50">
        {project.imageUrl ? (
          <Image src={project.imageUrl} alt="" fill sizes="76px" className="object-cover" />
        ) : (
          <Building2 className="h-8 w-8 text-brand-500" aria-hidden />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-phi-3">
        <div className="flex flex-wrap items-center gap-phi-2">
          <h1 className="type-hero text-ink">{project.name}</h1>
          <StatusBadge status={project.status} />
        </div>

        <div className="grid grid-cols-2 gap-y-phi-2 sm:grid-cols-3 xl:grid-cols-7 xl:gap-0">
          <Meta label="Location" value={project.city} />
          <Meta label="Total Wings" value={formatIndianNumber(project.totalWings)} />
          <Meta label="Total Towers" value={formatIndianNumber(project.totalTowers)} />
          <Meta label="Total Units" value={formatIndianNumber(project.totalUnits)} />
          <Meta label="Total Parking" value={formatIndianNumber(project.totalParking)} />
          <Meta
            label="Project Start"
            value={project.projectStart ? formatMonthYear(project.projectStart) : '—'}
          />
          <Meta
            label="Expected Completion"
            value={project.expectedCompletion ? formatMonthYear(project.expectedCompletion) : '—'}
          />
        </div>
      </div>
    </Card>
  );
}
