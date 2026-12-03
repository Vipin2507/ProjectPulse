'use client';

import {
  Building2,
  CalendarDays,
  CircleParking,
  LayoutGrid,
  MapPin,
  Warehouse,
} from 'lucide-react';
import { ErrorState } from '@/components/common/ErrorState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SkeletonBlock, SkeletonCard } from '@/components/common/SkeletonCard';
import { AreaTable } from '@/components/dashboard/AreaTable';
import { ConstructionProgressCard } from '@/components/dashboard/ConstructionProgressCard';
import { DonutCard, toDonutData } from '@/components/dashboard/DonutCard';
import { InventoryTable } from '@/components/dashboard/InventoryTable';
import { KpiGrid } from '@/components/dashboard/KpiGrid';
import { ParkingTable } from '@/components/dashboard/ParkingTable';
import { ProjectHeaderCard } from '@/components/dashboard/ProjectHeaderCard';
import { useProjectOverview } from '@/hooks/useProjectOverview';
import { errorMessage } from '@/lib/api/client';
import { chartColorFor } from '@/lib/constants';
import { formatAsOn, formatIndianNumber, formatMonthYear, sum } from '@/lib/format';
import { useUiStore } from '@/store/uiStore';
import type { AreaStatementRow, ParkingInventoryRow, ProjectDetails, UnitInventoryRow } from '@/types/project';

function unitDonut(rows: UnitInventoryRow[]) {
  return toDonutData(
    rows.map((row, index) => ({
      name: row.unitType,
      value: row.total,
      color: chartColorFor(row.unitType, index),
    })),
  );
}

function parkingDonut(rows: ParkingInventoryRow[]) {
  return toDonutData(
    rows.map((row, index) => ({
      name: row.parkingType,
      value: row.total,
      color: chartColorFor(row.parkingType, index),
    })),
  );
}

function areaDonut(rows: AreaStatementRow[]) {
  return toDonutData(
    rows.map((row, index) => ({
      name: row.unitType,
      value: row.totalArea,
      color: chartColorFor(row.unitType, index),
    })),
  );
}

function MobileFact({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin;
  label: string;
  value: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold tabular-nums leading-tight">{value}</p>
        <p className="text-[11px] text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

function MobileProjectCard({ project, asOn }: { project: ProjectDetails; asOn: string }) {
  return (
    <article className="overflow-hidden rounded-card border border-line bg-surface shadow-card lg:hidden">
      <div className="relative h-36 bg-brand-50 sm:h-40">
        {project.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={project.imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Building2 className="h-10 w-10 text-brand-500" aria-hidden />
          </div>
        )}
      </div>
      <div className="space-y-phi-2 p-phi-3">
        <div className="flex flex-wrap items-center gap-phi-2">
          <h2 className="text-xl font-bold leading-tight tracking-tight text-ink">{project.name}</h2>
          <StatusBadge status={project.status} />
        </div>
        <p className="flex items-center gap-1 text-sm text-ink-muted">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">{project.city}</span>
        </p>
        <p className="text-micro font-medium text-ink-secondary" suppressHydrationWarning>
          {formatAsOn(asOn)}
        </p>
        <div className="grid grid-cols-3 gap-phi-2">
          <MobileFact icon={Warehouse} label="Wings" value={String(project.totalWings)} />
          <MobileFact icon={Building2} label="Towers" value={String(project.totalTowers)} />
          <MobileFact icon={LayoutGrid} label="Units" value={formatIndianNumber(project.totalUnits)} />
          <MobileFact icon={CircleParking} label="Parking" value={formatIndianNumber(project.totalParking)} />
          <MobileFact icon={CalendarDays} label="Start" value={formatMonthYear(project.projectStart)} />
          <MobileFact icon={CalendarDays} label="Expected" value={formatMonthYear(project.expectedCompletion)} />
        </div>
      </div>
    </article>
  );
}

export default function ProjectOverviewPage({ params }: { params: { projectId: string } }) {
  const asOn = useUiStore((state) => state.asOnDate);
  const query = useProjectOverview(params.projectId, asOn);

  if (query.isPending) {
    return (
      <div className="space-y-4">
        <SkeletonBlock className="h-36 w-full" />
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard className="col-span-2 xl:col-span-1" />
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
          <SkeletonBlock className="h-56" />
        </div>
      </div>
    );
  }

  if (query.isError || !query.data) {
    return <ErrorState message={errorMessage(query.error)} onRetry={() => void query.refetch()} />;
  }

  const { project, financials, unitInventory, parkingInventory, areaStatement, construction } =
    query.data;
  const unitTotal = sum(unitInventory.map((row) => row.total));
  const parkingTotal = sum(parkingInventory.map((row) => row.total));
  const areaTotal = sum(areaStatement.map((row) => row.totalArea));

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="hidden lg:block">
        <ProjectHeaderCard project={project} />
      </div>
      <MobileProjectCard project={project} asOn={asOn} />

      <KpiGrid financials={financials} />

      <div className="grid items-stretch gap-phi-3 lg:grid-cols-3">
        <InventoryTable rows={unitInventory} compact />
        <ParkingTable rows={parkingInventory} compact />
        <AreaTable rows={areaStatement} compact />
      </div>

      <div className="grid items-stretch gap-phi-3 lg:grid-cols-3">
        <DonutCard
          title={`Units by Type (Total ${formatIndianNumber(unitTotal)})`}
          centerLabel={formatIndianNumber(unitTotal)}
          centerSub="Units"
          data={unitDonut(unitInventory)}
        />
        <DonutCard
          title={`Parking by Type (Total ${formatIndianNumber(parkingTotal)})`}
          centerLabel={formatIndianNumber(parkingTotal)}
          centerSub="Parking"
          data={parkingDonut(parkingInventory)}
        />
        <DonutCard
          title={`Area by Unit Type (Total ${formatIndianNumber(areaTotal)} Sq. Ft.)`}
          centerLabel={formatIndianNumber(areaTotal)}
          centerSub="Sq. Ft."
          data={areaDonut(areaStatement)}
        />
      </div>

      <ConstructionProgressCard progress={construction} />
    </div>
  );
}
