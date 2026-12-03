import type {
  AgeingBucket,
  AreaStatementRow,
  CollectionTrendPoint,
  ConstructionProgress,
  FinancialSummary,
  InstallmentRow,
  OutstandingCustomerRow,
  OutstandingUnitRow,
  ParkingInventoryRow,
  ProjectDetails,
  ProjectOverviewResponse,
  ProjectStatus,
  ProjectSummary,
  UnitInventoryRow,
} from '@/types/project';
import { asArray, asRecord, pickNumber, pickString, unwrapDataRoot } from './pick';

function normalizeStatus(raw: string): ProjectStatus {
  const t = raw.toLowerCase();
  if (t.includes('complete') || t.includes('ready')) return 'Completed';
  if (t.includes('plan') || t.includes('upcoming')) return 'Planning';
  if (t.includes('hold')) return 'On Hold';
  return 'Active';
}

function normalizeProjectType(raw: string): ProjectDetails['projectType'] {
  const t = raw.toLowerCase();
  if (t.includes('commercial') && t.includes('residential')) return 'Mixed Use';
  if (t.includes('commercial')) return 'Commercial';
  if (t.includes('mix')) return 'Mixed Use';
  return 'Residential';
}

/** Buildesk timestamps are sometimes epoch-ms; 0 means unknown. */
function dateFromBuildesk(value: unknown, text?: string | null): string {
  if (text && text.trim()) {
    const parsed = Date.parse(text);
    if (!Number.isNaN(parsed)) return new Date(parsed).toISOString();
  }
  const n = typeof value === 'number' ? value : Number(value);
  if (Number.isFinite(n) && n > 0) {
    // Heuristic: values > 1e12 are ms, else seconds.
    const ms = n > 1e12 ? n : n * 1000;
    return new Date(ms).toISOString();
  }
  return '';
}

function mapFinancials(root: Record<string, unknown>): FinancialSummary {
  const cards = asRecord(root.Cards) ?? {};
  return {
    totalSalesValue: pickNumber(cards, ['TotalSalesValue']),
    totalReceived: pickNumber(cards, ['TotalReceived']),
    outstanding: pickNumber(cards, ['Outstanding']),
    overdue: pickNumber(cards, ['OverdueAmount', 'OverDue']),
    notYetDue: pickNumber(cards, ['NotYetDue']),
  };
}

function mapUnits(root: Record<string, unknown>): UnitInventoryRow[] {
  return asArray(root.UnitTypeWiseInventory)
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      return {
        unitType: pickString(row, ['UnitType'], 'Unit'),
        total: pickNumber(row, ['TotalUnits', 'Total']),
        sold: pickNumber(row, ['Sold']),
        unsold: pickNumber(row, ['Unsold']),
        hold: pickNumber(row, ['Hold']),
      } satisfies UnitInventoryRow;
    })
    .filter((row): row is UnitInventoryRow => row !== null);
}

function mapParking(root: Record<string, unknown>): ParkingInventoryRow[] {
  return asArray(root.ParkingTypeWise)
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      return {
        parkingType: pickString(row, ['ParkingType'], 'Parking'),
        total: pickNumber(row, ['Total']),
        sold: pickNumber(row, ['Sold']),
        unsold: pickNumber(row, ['Unsold']),
      } satisfies ParkingInventoryRow;
    })
    .filter((row): row is ParkingInventoryRow => row !== null);
}

function mapArea(root: Record<string, unknown>): AreaStatementRow[] {
  return asArray(root.AreaStatement)
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      return {
        unitType: pickString(row, ['UnitType'], 'Unit'),
        totalArea: pickNumber(row, ['TotalArea']),
        soldArea: pickNumber(row, ['SoldArea']),
        unsoldArea: pickNumber(row, ['UnsoldArea']),
      } satisfies AreaStatementRow;
    })
    .filter((row): row is AreaStatementRow => row !== null);
}

function mapProject(projectId: string, root: Record<string, unknown>): ProjectDetails {
  const project = asRecord(root.Project) ?? {};
  const name = pickString(project, ['ProjectName', 'Name'], `Project ${projectId}`).trim();
  return {
    id: String(pickNumber(project, ['ProjectId'], Number(projectId)) || projectId),
    name,
    shortName: name,
    status: normalizeStatus(pickString(project, ['Status'], 'Active')),
    city: pickString(project, ['Location', 'SiteAddress', 'StateName'], '—') || '—',
    totalUnits: pickNumber(project, ['TotalUnits', 'NumberOfUnits']),
    totalParking: pickNumber(project, ['TotalParking', 'NumberOfParkingUnits']),
    completionPercent: pickNumber(project, ['CompletedPercentage', 'CompletionPercent']),
    imageUrl: pickString(project, ['ProjectImage', 'ThumbnailImage'], '') || null,
    totalWings: pickNumber(project, ['TotalWings']),
    totalTowers: pickNumber(project, ['TotalTowers']),
    projectType: normalizeProjectType(pickString(project, ['Type', 'ProjectType'], 'Residential')),
    reraNumber: pickString(project, ['Rera', 'ReraNumber'], '—') || '—',
    projectStart: dateFromBuildesk(
      project.ProjectStartDate ?? project.StartDate,
      pickString(project, ['ProjectStartDateText'], '') || null,
    ),
    expectedCompletion: dateFromBuildesk(
      project.ExpectedCompletionDate ?? project.EndDate,
      pickString(project, ['ExpectedCompletionDateText'], '') || null,
    ),
    about: pickString(project, ['Highlights', 'Amenities', 'About'], '') || '',
  };
}

export function mapSalesDashboardToOverview(
  projectId: string,
  asOn: string,
  data: unknown,
): ProjectOverviewResponse {
  const root = unwrapDataRoot(data);
  const asOnFromApi = pickString(root, ['AsOnDate'], '');
  return {
    project: mapProject(projectId, root),
    asOn: asOnFromApi ? dateFromBuildesk(root.AsOnTimeStamp, asOnFromApi) : asOn,
    financials: mapFinancials(root),
    unitInventory: mapUnits(root),
    parkingInventory: mapParking(root),
    areaStatement: mapArea(root),
    construction: {
      overallPercent: pickNumber(asRecord(root.Project) ?? {}, ['CompletedPercentage']),
      stages: [],
    },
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

export function mapProjectDetailsList(data: unknown): ProjectSummary[] {
  return asArray(data)
    .map((item) => {
      const row = asRecord(item);
      if (!row) return null;
      const id = String(pickNumber(row, ['Id', 'ProjectId']));
      if (!id || id === '0') return null;
      const name = pickString(row, ['Name', 'ProjectName'], `Project ${id}`).trim();
      const completed = Boolean(row.IsCompleted);
      return {
        id,
        name,
        shortName: name,
        status: completed
          ? 'Completed'
          : normalizeStatus(pickString(row, ['Status'], 'Active')),
        city:
          pickString(row, ['SiteAddress', 'StateName', 'ProjectSite', 'Location'], '—') || '—',
        totalUnits: pickNumber(row, ['NumberOfUnits', 'TotalUnits']),
        totalParking: pickNumber(row, ['NumberOfParkingUnits', 'TotalParking']),
        completionPercent: pickNumber(row, ['CompletedPercentage']),
        imageUrl: pickString(row, ['ThumbnailImage', 'ProjectImage'], '') || null,
      } satisfies ProjectSummary;
    })
    .filter((row): row is ProjectSummary => row !== null);
}

export function mapProjectDetailsItem(
  projectId: string,
  listData: unknown,
  dashboardData?: unknown,
): ProjectDetails {
  const fromList = asArray(listData)
    .map((item) => asRecord(item))
    .find((row) => row && String(row.Id) === String(projectId));

  const overview = dashboardData
    ? mapSalesDashboardToOverview(projectId, new Date().toISOString(), dashboardData)
    : null;

  if (!fromList && overview) return overview.project;

  const base = overview?.project;
  const name = pickString(fromList ?? {}, ['Name'], base?.name ?? `Project ${projectId}`).trim();
  return {
    id: projectId,
    name,
    shortName: name,
    status: fromList?.IsCompleted
      ? 'Completed'
      : (base?.status ?? normalizeStatus(pickString(fromList ?? {}, ['Status'], 'Active'))),
    city:
      pickString(fromList ?? {}, ['SiteAddress', 'StateName', 'ProjectSite'], '') ||
      base?.city ||
      '—',
    totalUnits: pickNumber(fromList ?? {}, ['NumberOfUnits'], base?.totalUnits ?? 0),
    totalParking: pickNumber(fromList ?? {}, ['NumberOfParkingUnits'], base?.totalParking ?? 0),
    completionPercent: pickNumber(
      fromList ?? {},
      ['CompletedPercentage'],
      base?.completionPercent ?? 0,
    ),
    imageUrl:
      pickString(fromList ?? {}, ['ThumbnailImage'], '') ||
      base?.imageUrl ||
      null,
    totalWings: base?.totalWings ?? 0,
    totalTowers: base?.totalTowers ?? 0,
    projectType: normalizeProjectType(
      pickString(fromList ?? {}, ['Type'], base?.projectType ?? 'Residential'),
    ),
    reraNumber: pickString(fromList ?? {}, ['Rera'], base?.reraNumber ?? '—') || '—',
    projectStart: dateFromBuildesk(fromList?.StartDate, null),
    expectedCompletion: dateFromBuildesk(fromList?.EndDate, null),
    about:
      pickString(fromList ?? {}, ['Highlights', 'Amenities'], '') ||
      base?.about ||
      '',
  };
}

export function mapCollectionTrend(root: Record<string, unknown>): CollectionTrendPoint[] {
  void root;
  return [];
}

export function mapInstallments(root: Record<string, unknown>): InstallmentRow[] {
  void root;
  return [];
}

export function mapOutstandingCustomers(root: Record<string, unknown>): OutstandingCustomerRow[] {
  void root;
  return [];
}

export function mapOutstandingUnits(root: Record<string, unknown>): OutstandingUnitRow[] {
  void root;
  return [];
}

export function mapAgeing(root: Record<string, unknown>): AgeingBucket[] {
  void root;
  return [];
}

export function emptyConstruction(): ConstructionProgress {
  return { overallPercent: 0, stages: [] };
}
