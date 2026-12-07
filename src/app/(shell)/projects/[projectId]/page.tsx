'use client';

import { useState } from 'react';
import { ErrorState } from '@/components/common/ErrorState';
import { SegmentedTabs } from '@/components/common/SegmentedTabs';
import { SkeletonBlock, SkeletonCard } from '@/components/common/SkeletonCard';
import { AreaTable } from '@/components/dashboard/AreaTable';
import { ConstructionProgressCard } from '@/components/dashboard/ConstructionProgressCard';
import { DonutCard, toDonutData } from '@/components/dashboard/DonutCard';
import { InventoryTable } from '@/components/dashboard/InventoryTable';
import { KpiGrid } from '@/components/dashboard/KpiGrid';
import { ParkingTable } from '@/components/dashboard/ParkingTable';
import { ProjectHeaderCard } from '@/components/dashboard/ProjectHeaderCard';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useProjectOverview } from '@/hooks/useProjectOverview';
import { errorMessage } from '@/lib/api/client';
import { chartColorFor } from '@/lib/constants';
import { formatIndianNumber, sum } from '@/lib/format';
import { useUiStore } from '@/store/uiStore';
import type { AreaStatementRow, ParkingInventoryRow, UnitInventoryRow } from '@/types/project';

type MobileSection = 'units' | 'parking' | 'area' | 'build';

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

export default function ProjectOverviewPage({ params }: { params: { projectId: string } }) {
  const asOn = useUiStore((state) => state.asOnDate);
  const query = useProjectOverview(params.projectId, asOn);
  const isMobile = useIsMobile();
  const [section, setSection] = useState<MobileSection>('units');

  if (query.isPending) {
    return (
      <div className="space-y-3">
        <SkeletonBlock className="h-28 w-full" />
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard className="col-span-2 md:col-span-1" />
        </div>
        <SkeletonBlock className="h-48" />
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

  const unitsBlock = (
    <section className="grid items-stretch gap-1.5 md:grid-cols-2 md:gap-2">
      <InventoryTable rows={unitInventory} compact={isMobile} />
      <DonutCard
        compact
        title={`Units by Type · ${formatIndianNumber(unitTotal)}`}
        centerLabel={formatIndianNumber(unitTotal)}
        centerSub="Units"
        data={unitDonut(unitInventory)}
      />
    </section>
  );

  const parkingBlock = (
    <section className="grid items-stretch gap-1.5 md:grid-cols-2 md:gap-2">
      <ParkingTable rows={parkingInventory} compact={isMobile} />
      <DonutCard
        compact
        title={`Parking by Type · ${formatIndianNumber(parkingTotal)}`}
        centerLabel={formatIndianNumber(parkingTotal)}
        centerSub="Parking"
        data={parkingDonut(parkingInventory)}
      />
    </section>
  );

  const areaBlock = (
    <section className="grid items-stretch gap-1.5 md:grid-cols-2 md:gap-2">
      <AreaTable rows={areaStatement} compact={isMobile} />
      <DonutCard
        compact
        title={`Area by Type · ${formatIndianNumber(areaTotal)} Sq.Ft.`}
        centerLabel={formatIndianNumber(areaTotal)}
        centerSub="Sq. Ft."
        data={areaDonut(areaStatement)}
      />
    </section>
  );

  return (
    <div className="space-y-2 sm:space-y-2.5">
      <ProjectHeaderCard project={project} />

      <KpiGrid financials={financials} />

      {isMobile ? (
        <div className="space-y-2">
          <div className="z-20 border-b border-line/80 bg-page/95 py-1 backdrop-blur-[10px]">
            <SegmentedTabs
              label="Dashboard sections"
              value={section}
              onChange={setSection}
              options={[
                { value: 'units', label: 'Units' },
                { value: 'parking', label: 'Parking' },
                { value: 'area', label: 'Area' },
                { value: 'build', label: 'Build' },
              ]}
            />
          </div>
          {section === 'units' ? unitsBlock : null}
          {section === 'parking' ? parkingBlock : null}
          {section === 'area' ? areaBlock : null}
          {section === 'build' ? <ConstructionProgressCard progress={construction} /> : null}
        </div>
      ) : (
        <div className="space-y-2 sm:space-y-2.5">
          {unitsBlock}
          {parkingBlock}
          {areaBlock}
          <ConstructionProgressCard progress={construction} />
        </div>
      )}
    </div>
  );
}
