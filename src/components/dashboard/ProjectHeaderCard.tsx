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
    <div className={cn('min-w-0', className)}>
      <p className="text-[10px] font-medium uppercase tracking-[0.06em] text-ink-muted sm:text-micro sm:normal-case sm:tracking-normal">
        {label}
      </p>
      <p className="mt-0.5 break-words text-sm font-semibold tabular-nums leading-tight text-ink">
        {value}
      </p>
    </div>
  );
}

export function ProjectHeaderCard({ project }: { project: ProjectDetails }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex gap-3 p-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-brand-100 bg-brand-50 sm:h-20 sm:w-20">
          {project.imageUrl ? (
            <Image src={project.imageUrl} alt="" fill sizes="80px" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Building2 className="h-7 w-7 text-brand-500" aria-hidden />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-bold leading-tight tracking-tight text-ink sm:text-xl">
              {project.name}
            </h1>
            <StatusBadge status={project.status} />
          </div>

          <div className="grid grid-cols-3 gap-x-2 gap-y-2 border-t border-line pt-2 sm:grid-cols-4 xl:grid-cols-7">
            <Meta
              label="Location"
              value={project.city || '—'}
              className="col-span-3 sm:col-span-2 xl:col-span-1"
            />
            <Meta label="Wings" value={formatIndianNumber(project.totalWings)} />
            <Meta label="Towers" value={formatIndianNumber(project.totalTowers)} />
            <Meta label="Units" value={formatIndianNumber(project.totalUnits)} />
            <Meta label="Parking" value={formatIndianNumber(project.totalParking)} />
            <Meta
              label="Start"
              value={project.projectStart ? formatMonthYear(project.projectStart) : '—'}
            />
            <Meta
              label="Expected"
              value={project.expectedCompletion ? formatMonthYear(project.expectedCompletion) : '—'}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}
