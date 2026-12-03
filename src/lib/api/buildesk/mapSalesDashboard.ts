import { CRORE } from '@/lib/format';
import type {
  AgeingBucket,
  AreaStatementRow,
  CollectionTrendPoint,
  ConstructionProgress,
  ConstructionStage,
  FinancialSummary,
  InstallmentRow,
  OutstandingCustomerRow,
  OutstandingUnitRow,
  ParkingInventoryRow,
  ParkingType,
  ProjectDetails,
  ProjectOverviewResponse,
  ProjectStatus,
  ProjectSummary,
  UnitInventoryRow,
  UnitType,
} from '@/types/project';
import { asArray, asRecord, pick, pickNumber, pickString, unwrapDataRoot } from './pick';

const UNIT_TYPES: UnitType[] = ['1 BHK', '2 BHK', '3 BHK', '4 BHK'];
const PARKING_TYPES: ParkingType[] = ['Car Parking', 'Two Wheeler', 'Visitor Parking'];
const STAGE_DEFS: Array<{ key: ConstructionStage['key']; label: string; aliases: string[] }> = [
  { key: 'land_approvals', label: 'Land & Approvals', aliases: ['land', 'approval', 'approvals'] },
  { key: 'foundation', label: 'Foundation', aliases: ['foundation'] },
  { key: 'structure', label: 'Structure', aliases: ['structure', 'slab'] },
  { key: 'brickwork', label: 'Brickwork', aliases: ['brick'] },
  { key: 'plastering', label: 'Plastering', aliases: ['plaster'] },
  { key: 'finishing', label: 'Finishing', aliases: ['finish', 'finishing'] },
  { key: 'possession', label: 'Possession', aliases: ['possession', 'handover'] },
];

function moneyToRupees(value: number): number {
  // Buildesk often returns amounts already in rupees; if the figure looks like crores, scale up.
  if (value > 0 && value < 10_000) return Math.round(value * CRORE);
  return Math.round(value);
}

function normalizeUnitType(raw: string): UnitType | null {
  const t = raw.toUpperCase().replace(/\s+/g, ' ').trim();
  if (t.includes('1') && t.includes('BHK')) return '1 BHK';
  if (t.includes('2') && t.includes('BHK')) return '2 BHK';
  if (t.includes('3') && t.includes('BHK')) return '3 BHK';
  if (t.includes('4') && t.includes('BHK')) return '4 BHK';
  return null;
}

function normalizeParkingType(raw: string): ParkingType | null {
  const t = raw.toLowerCase();
  if (t.includes('visit')) return 'Visitor Parking';
  if (t.includes('two') || t.includes('2w') || t.includes('bike') || t.includes('wheeler')) {
    return 'Two Wheeler';
  }
  if (t.includes('car') || t.includes('4w') || t.includes('parking')) return 'Car Parking';
  return null;
}

function normalizeStatus(raw: string): ProjectStatus {
  const t = raw.toLowerCase();
  if (t.includes('complete') || t.includes('ready')) return 'Completed';
  if (t.includes('plan') || t.includes('upcoming')) return 'Planning';
  if (t.includes('hold')) return 'On Hold';
  return 'Active';
}

function mapUnits(root: Record<string, unknown>): UnitInventoryRow[] {
  const raw = asArray(
    pick(
      root,
      'UnitInventory',
      'UnitTypeWiseInventory',
      'UnitTypeWise',
      'UnitsByType',
      'UnitTypeList',
      'lstUnitType',
      'UnitDetails',
    ),
  );
  const byType = new Map<UnitType, UnitInventoryRow>();
  for (const item of raw) {
    const row = asRecord(item);
    if (!row) continue;
    const type = normalizeUnitType(pickString(row, ['UnitType', 'Type', 'Name', 'BHK', 'FlatType'], ''));
    if (!type) continue;
    const total = pickNumber(row, ['Total', 'TotalUnits', 'UnitCount', 'Count']);
    const sold = pickNumber(row, ['Sold', 'SoldUnits', 'Booked', 'BookedUnits']);
    const hold = pickNumber(row, ['Hold', 'OnHold', 'HoldUnits', 'Blocked']);
    const unsold = pickNumber(row, ['Unsold', 'Available', 'UnsoldUnits'], Math.max(0, total - sold - hold));
    byType.set(type, { unitType: type, total, sold, unsold, hold });
  }
  if (byType.size === 0) {
    // Scalar fallbacks on the root object.
    const total = pickNumber(root, ['TotalUnits', 'UnitCount']);
    const sold = pickNumber(root, ['SoldUnits', 'TotalSoldUnits']);
    if (total > 0) {
      return [{ unitType: '2 BHK', total, sold, unsold: Math.max(0, total - sold), hold: 0 }];
    }
  }
  return UNIT_TYPES.map((unitType) => byType.get(unitType) ?? { unitType, total: 0, sold: 0, unsold: 0, hold: 0 }).filter(
    (row) => row.total > 0 || byType.has(row.unitType),
  );
}

function mapParking(root: Record<string, unknown>): ParkingInventoryRow[] {
  const raw = asArray(
    pick(root, 'ParkingInventory', 'ParkingTypeWise', 'ParkingByType', 'lstParking', 'ParkingDetails'),
  );
  const byType = new Map<ParkingType, ParkingInventoryRow>();
  for (const item of raw) {
    const row = asRecord(item);
    if (!row) continue;
    const type = normalizeParkingType(
      pickString(row, ['ParkingType', 'Type', 'Name', 'ParkingName'], ''),
    );
    if (!type) continue;
    const total = pickNumber(row, ['Total', 'TotalParking', 'Count']);
    const sold = pickNumber(row, ['Sold', 'SoldParking', 'Booked']);
    const unsold = pickNumber(row, ['Unsold', 'Available'], Math.max(0, total - sold));
    byType.set(type, { parkingType: type, total, sold, unsold });
  }
  if (byType.size === 0) {
    const total = pickNumber(root, ['TotalParking', 'ParkingCount']);
    const sold = pickNumber(root, ['SoldParking', 'TotalSoldParking']);
    if (total > 0) {
      return [{ parkingType: 'Car Parking', total, sold, unsold: Math.max(0, total - sold) }];
    }
  }
  return PARKING_TYPES.map(
    (parkingType) => byType.get(parkingType) ?? { parkingType, total: 0, sold: 0, unsold: 0 },
  ).filter((row) => row.total > 0 || byType.has(row.parkingType));
}

function mapArea(root: Record<string, unknown>, units: UnitInventoryRow[]): AreaStatementRow[] {
  const raw = asArray(
    pick(root, 'AreaStatement', 'AreaByUnitType', 'CarpetArea', 'lstArea', 'AreaDetails'),
  );
  const byType = new Map<UnitType, AreaStatementRow>();
  for (const item of raw) {
    const row = asRecord(item);
    if (!row) continue;
    const type = normalizeUnitType(pickString(row, ['UnitType', 'Type', 'Name', 'BHK'], ''));
    if (!type) continue;
    const totalArea = pickNumber(row, ['TotalArea', 'Area', 'CarpetArea', 'TotalCarpetArea']);
    const soldArea = pickNumber(row, ['SoldArea', 'SoldCarpetArea']);
    const unsoldArea = pickNumber(row, ['UnsoldArea', 'AvailableArea'], Math.max(0, totalArea - soldArea));
    byType.set(type, { unitType: type, totalArea, soldArea, unsoldArea });
  }
  if (byType.size === 0) {
    return units.map((unit) => ({
      unitType: unit.unitType,
      totalArea: unit.total * 1000,
      soldArea: unit.sold * 1000,
      unsoldArea: (unit.unsold + unit.hold) * 1000,
    }));
  }
  return UNIT_TYPES.map(
    (unitType) =>
      byType.get(unitType) ?? { unitType, totalArea: 0, soldArea: 0, unsoldArea: 0 },
  ).filter((row) => row.totalArea > 0 || byType.has(row.unitType));
}

function mapFinancials(root: Record<string, unknown>): FinancialSummary {
  const totalSalesValue = moneyToRupees(
    pickNumber(root, [
      'TotalSalesValue',
      'AgreementValue',
      'TotalAgreementValue',
      'SalesValue',
      'TotalSaleValue',
    ]),
  );
  const totalReceived = moneyToRupees(
    pickNumber(root, ['TotalReceived', 'ReceivedAmount', 'CollectionAmount', 'TotalCollection']),
  );
  const overdue = moneyToRupees(
    pickNumber(root, ['Overdue', 'OverdueAmount', 'TotalOverdue', 'OverDueAmount']),
  );
  const notYetDue = moneyToRupees(
    pickNumber(root, ['NotYetDue', 'NotDue', 'BalanceNotDue', 'UpcomingDue']),
  );
  const outstandingRaw = pickNumber(root, ['Outstanding', 'OutstandingAmount', 'TotalOutstanding']);
  const outstanding =
    outstandingRaw > 0
      ? moneyToRupees(outstandingRaw)
      : Math.max(0, totalSalesValue - totalReceived) || overdue + notYetDue;

  return {
    totalSalesValue,
    totalReceived,
    outstanding,
    overdue,
    notYetDue: notYetDue || Math.max(0, outstanding - overdue),
  };
}

function mapConstruction(root: Record<string, unknown>): ConstructionProgress {
  const construction = asRecord(
    pick(root, 'Construction', 'ConstructionProgress', 'ProjectProgress', 'Progress'),
  );
  const overallPercent = pickNumber(
    construction ?? root,
    ['OverallPercent', 'CompletionPercent', 'CompletedPercent', 'ProgressPercent', 'Percentage'],
  );
  const stagesRaw = asArray(pick(construction ?? root, 'Stages', 'StageList', 'Milestones', 'lstStage'));
  const stages: ConstructionStage[] = STAGE_DEFS.map((def) => {
    const match = stagesRaw
      .map((item) => asRecord(item))
      .find((row) => {
        if (!row) return false;
        const label = pickString(row, ['Label', 'Name', 'Stage', 'StageName', 'Title'], '').toLowerCase();
        return def.aliases.some((alias) => label.includes(alias));
      });
    return {
      key: def.key,
      label: def.label,
      percent: match
        ? pickNumber(match, ['Percent', 'Percentage', 'Progress', 'CompletionPercent'])
        : 0,
    };
  });
  return { overallPercent, stages };
}

function mapProject(projectId: string, root: Record<string, unknown>): ProjectDetails {
  const name = pickString(
    root,
    ['ProjectName', 'Name', 'Project', 'ProjectTitle'],
    `Project ${projectId}`,
  );
  const shortName = pickString(root, ['ShortName', 'ProjectShortName'], name);
  const status = normalizeStatus(pickString(root, ['Status', 'ProjectStatus'], 'Active'));
  const city = pickString(root, ['City', 'Location', 'ProjectCity', 'SiteLocation'], '—');
  const units = mapUnits(root);
  const parking = mapParking(root);
  const construction = mapConstruction(root);

  return {
    id: projectId,
    name,
    shortName,
    status,
    city,
    totalUnits: pickNumber(root, ['TotalUnits', 'UnitCount'], units.reduce((s, r) => s + r.total, 0)),
    totalParking: pickNumber(
      root,
      ['TotalParking', 'ParkingCount'],
      parking.reduce((s, r) => s + r.total, 0),
    ),
    completionPercent: construction.overallPercent,
    imageUrl: pickString(root, ['ImageUrl', 'ProjectImage', 'ThumbnailUrl'], '') || null,
    totalWings: pickNumber(root, ['TotalWings', 'Wings', 'WingCount']),
    totalTowers: pickNumber(root, ['TotalTowers', 'Towers', 'TowerCount']),
    projectType: (() => {
      const raw = pickString(root, ['ProjectType', 'Type'], 'Residential').toLowerCase();
      if (raw.includes('commercial')) return 'Commercial';
      if (raw.includes('mix')) return 'Mixed Use';
      return 'Residential';
    })(),
    reraNumber: pickString(root, ['ReraNumber', 'RERANo', 'ReraNo', 'RERA'], '—'),
    projectStart: pickString(root, ['ProjectStart', 'StartDate', 'StartOn'], new Date().toISOString()),
    expectedCompletion: pickString(
      root,
      ['ExpectedCompletion', 'EndDate', 'CompletionDate', 'PossessionDate'],
      new Date().toISOString(),
    ),
    about: pickString(root, ['About', 'Description', 'ProjectDescription'], ''),
  };
}

export function mapCollectionTrend(root: Record<string, unknown>): CollectionTrendPoint[] {
  const raw = asArray(
    pick(root, 'CollectionTrend', 'MonthlySales', 'SalesTrend', 'lstCollectionTrend', 'Trend'),
  );
  return raw
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      return {
        month: pickString(row, ['Month', 'MonthName', 'Label', 'Period'], ''),
        salesValueCumulative: moneyToRupees(
          pickNumber(row, ['SalesValueCumulative', 'SalesValue', 'AgreementValue', 'Sales']),
        ),
        receivedCumulative: moneyToRupees(
          pickNumber(row, ['ReceivedCumulative', 'Received', 'Collection', 'Collected']),
        ),
      } satisfies CollectionTrendPoint;
    })
    .filter((row): row is CollectionTrendPoint => Boolean(row && row.month));
}

export function mapInstallments(root: Record<string, unknown>): InstallmentRow[] {
  const raw = asArray(
    pick(root, 'Installments', 'InstallmentWise', 'PaymentPlan', 'lstInstallment'),
  );
  return raw
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      const demanded = moneyToRupees(pickNumber(row, ['Demanded', 'Demand', 'Amount']));
      const received = moneyToRupees(pickNumber(row, ['Received', 'Collected', 'Paid']));
      return {
        installment: pickString(row, ['Installment', 'Name', 'Stage', 'Milestone'], ''),
        demanded,
        received,
        pending: moneyToRupees(pickNumber(row, ['Pending', 'Balance'], Math.max(0, demanded - received))),
      } satisfies InstallmentRow;
    })
    .filter((row): row is InstallmentRow => Boolean(row && row.installment));
}

export function mapOutstandingCustomers(root: Record<string, unknown>): OutstandingCustomerRow[] {
  const raw = asArray(
    pick(root, 'TopCustomers', 'OutstandingCustomers', 'CustomerOutstanding', 'lstCustomer'),
  );
  return raw
    .map((item, index) => {
      const row = asRecord(item);
      if (!row) return null;
      return {
        customerId: pickString(row, ['CustomerId', 'Id', 'BuyerId'], `cust-${index + 1}`),
        customerName: pickString(row, ['CustomerName', 'Name', 'BuyerName'], '—'),
        unitNo: pickString(row, ['UnitNo', 'Unit', 'FlatNo', 'UnitNumber'], '—'),
        outstanding: moneyToRupees(pickNumber(row, ['Outstanding', 'OutstandingAmount', 'Amount'])),
        overdue: moneyToRupees(pickNumber(row, ['Overdue', 'OverdueAmount'])),
      } satisfies OutstandingCustomerRow;
    })
    .filter((row): row is OutstandingCustomerRow => row !== null);
}

export function mapOutstandingUnits(root: Record<string, unknown>): OutstandingUnitRow[] {
  const raw = asArray(pick(root, 'OutstandingUnits', 'UnitWiseOutstanding', 'lstUnitOutstanding'));
  return raw
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      const unitType =
        normalizeUnitType(pickString(row, ['UnitType', 'Type', 'BHK'], '2 BHK')) ?? '2 BHK';
      return {
        unitNo: pickString(row, ['UnitNo', 'Unit', 'FlatNo'], '—'),
        unitType,
        tower: pickString(row, ['Tower', 'Wing', 'Block'], '—'),
        outstanding: moneyToRupees(pickNumber(row, ['Outstanding', 'OutstandingAmount', 'Amount'])),
        overdue: moneyToRupees(pickNumber(row, ['Overdue', 'OverdueAmount'])),
      } satisfies OutstandingUnitRow;
    })
    .filter((row): row is OutstandingUnitRow => row !== null);
}

export function mapAgeing(root: Record<string, unknown>): AgeingBucket[] {
  const raw = asArray(pick(root, 'Ageing', 'OutstandingAgeing', 'AgeingBuckets', 'lstAgeing'));
  const buckets: AgeingBucket['bucket'][] = ['0-30 days', '31-60 days', '61-90 days', '90+ days'];
  if (raw.length === 0) return buckets.map((bucket) => ({ bucket, amount: 0, customers: 0 }));
  return raw.map((item, index) => {
    const row = asRecord(item) ?? {};
    const label = pickString(row, ['Bucket', 'Ageing', 'Name', 'Range'], buckets[index] ?? '90+ days');
    const bucket = (buckets.find((b) => label.includes(b.split(' ')[0] ?? '')) ??
      buckets[Math.min(index, buckets.length - 1)]) as AgeingBucket['bucket'];
    return {
      bucket,
      amount: moneyToRupees(pickNumber(row, ['Amount', 'Outstanding', 'Value'])),
      customers: pickNumber(row, ['Customers', 'CustomerCount', 'Count']),
    };
  });
}

export function mapSalesDashboardToOverview(
  projectId: string,
  asOn: string,
  data: unknown,
): ProjectOverviewResponse {
  const root = unwrapDataRoot(data);
  const unitInventory = mapUnits(root);
  const parkingInventory = mapParking(root);
  const areaStatement = mapArea(root, unitInventory);
  const project = mapProject(projectId, root);
  return {
    project,
    asOn,
    financials: mapFinancials(root),
    unitInventory,
    parkingInventory,
    areaStatement,
    construction: mapConstruction(root),
  };
}

export function mapSalesDashboardToSummary(projectId: string, data: unknown): ProjectSummary {
  const details = mapProject(projectId, unwrapDataRoot(data));
  return {
    id: details.id,
    name: details.name,
    shortName: details.shortName,
    status: details.status,
    city: details.city,
    totalUnits: details.totalUnits,
    totalParking: details.totalParking,
    completionPercent: details.completionPercent,
    imageUrl: details.imageUrl,
  };
}
