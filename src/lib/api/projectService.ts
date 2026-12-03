import type {
  AgeingBucket,
  AreaStatementRow,
  CollectionTrendPoint,
  ConstructionProgress,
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
import { buildeskGet, buildeskGetEnvelope, toNumericProjectId } from '@/lib/api/buildesk/client';
import {
  emptyConstruction,
  mapAgeing,
  mapCollectionTrend,
  mapInstallments,
  mapOutstandingCustomers,
  mapOutstandingUnits,
  mapProjectDetailsItem,
  mapProjectDetailsList,
  mapSalesDashboardToOverview,
} from '@/lib/api/buildesk/mapSalesDashboard';
import { unwrapDataRoot } from '@/lib/api/buildesk/pick';
import { defaultBuildeskProjectId } from '@/lib/api/projectIds';
import { asOnToTimestampMs } from '@/lib/asOn';

const dashboardCache = new Map<string, { at: number; data: unknown }>();
const CACHE_MS = 30_000;
const PROJECT_PAGE_SIZE = 200;

async function fetchSalesDashboard(projectId: string, asOn: string): Promise<unknown> {
  const numericId = toNumericProjectId(projectId);
  const asOnMs = asOnToTimestampMs(asOn);
  const cacheKey = `${numericId}:${asOn}`;
  const cached = dashboardCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;

  const data = await buildeskGet<unknown>('GetSalesDashboard', {
    ProjectId: numericId,
    AsOnTimeStamp: asOnMs,
  });
  dashboardCache.set(cacheKey, { at: Date.now(), data });
  return data;
}

async function fetchProjectDetailsPage(params: {
  projectId?: number;
  search?: string;
  pageNumber: number;
  pageSize: number;
}): Promise<{ raw: unknown; rows: ProjectSummary[]; total: number }> {
  const envelope = await buildeskGetEnvelope<unknown>('GetProjectDetailsV1', {
    FromDate: 0,
    ToDate: 0,
    PageNumber: params.pageNumber,
    PageSize: params.pageSize,
    ProjectId: params.projectId ?? 0,
    Keyword: params.search ?? '',
  });

  const pagination =
    envelope.Pagination && typeof envelope.Pagination === 'object'
      ? (envelope.Pagination as Record<string, unknown>)
      : null;
  const total = Number(pagination?.Count ?? 0);

  return {
    raw: envelope.Data,
    rows: mapProjectDetailsList(envelope.Data),
    total: Number.isFinite(total) ? total : 0,
  };
}

/** Fetches every page of GetProjectDetailsV1 (ProjectId: 0). */
async function fetchAllProjects(params?: {
  search?: string;
}): Promise<ProjectSummary[]> {
  const first = await fetchProjectDetailsPage({
    search: params?.search,
    pageNumber: 1,
    pageSize: PROJECT_PAGE_SIZE,
  });

  const all = [...first.rows];
  const total = first.total || first.rows.length;
  const pages = Math.max(1, Math.ceil(total / PROJECT_PAGE_SIZE));

  for (let page = 2; page <= pages; page += 1) {
    const next = await fetchProjectDetailsPage({
      search: params?.search,
      pageNumber: page,
      pageSize: PROJECT_PAGE_SIZE,
    });
    all.push(...next.rows);
    if (next.rows.length === 0) break;
  }

  const seen = new Set<string>();
  return all.filter((project) => {
    if (seen.has(project.id)) return false;
    seen.add(project.id);
    return true;
  });
}

async function overviewFromApi(projectId: string, asOn: string): Promise<ProjectOverviewResponse> {
  const data = await fetchSalesDashboard(projectId, asOn);
  return mapSalesDashboardToOverview(String(toNumericProjectId(projectId)), asOn, data);
}

export function getProjects(params: {
  status?: ProjectStatus;
  search?: string;
}): Promise<ProjectSummary[]> {
  return (async () => {
    let rows = await fetchAllProjects({ search: params.search });
    if (params.status) rows = rows.filter((project) => project.status === params.status);
    return rows;
  })();
}

export function getProjectOverview(
  projectId: string,
  asOn: string,
): Promise<ProjectOverviewResponse> {
  return overviewFromApi(projectId, asOn);
}

export function getUnitInventory(projectId: string, asOn: string): Promise<UnitInventoryRow[]> {
  return overviewFromApi(projectId, asOn).then((overview) => overview.unitInventory);
}

export function getParkingInventory(
  projectId: string,
  asOn: string,
): Promise<ParkingInventoryRow[]> {
  return overviewFromApi(projectId, asOn).then((overview) => overview.parkingInventory);
}

export function getAreaStatement(projectId: string, asOn: string): Promise<AreaStatementRow[]> {
  return overviewFromApi(projectId, asOn).then((overview) => overview.areaStatement);
}

export function getCollectionTrend(
  projectId: string,
  asOn: string,
): Promise<CollectionTrendPoint[]> {
  return fetchSalesDashboard(projectId, asOn).then((data) =>
    mapCollectionTrend(unwrapDataRoot(data)),
  );
}

export function getInstallmentWise(projectId: string, asOn: string): Promise<InstallmentRow[]> {
  return fetchSalesDashboard(projectId, asOn).then((data) => mapInstallments(unwrapDataRoot(data)));
}

export function getOutstandingTopCustomers(
  projectId: string,
  asOn: string,
  limit: number,
): Promise<OutstandingCustomerRow[]> {
  return fetchSalesDashboard(projectId, asOn).then((data) =>
    mapOutstandingCustomers(unwrapDataRoot(data)).slice(0, limit),
  );
}

export function getOutstandingUnitWise(
  projectId: string,
  asOn: string,
): Promise<OutstandingUnitRow[]> {
  return fetchSalesDashboard(projectId, asOn).then((data) =>
    mapOutstandingUnits(unwrapDataRoot(data)),
  );
}

export function getOutstandingAgeing(projectId: string, asOn: string): Promise<AgeingBucket[]> {
  return fetchSalesDashboard(projectId, asOn).then((data) => mapAgeing(unwrapDataRoot(data)));
}

export function getConstructionProgress(
  projectId: string,
  asOn?: string,
): Promise<ConstructionProgress> {
  const date = asOn ?? new Date().toISOString().slice(0, 10);
  return overviewFromApi(projectId, date).then((overview) =>
    overview.construction.stages.length ? overview.construction : emptyConstruction(),
  );
}

export function getProjectDetails(projectId: string, asOn?: string): Promise<ProjectDetails> {
  return (async () => {
    const numericId = toNumericProjectId(projectId);
    const date = asOn ?? new Date().toISOString().slice(0, 10);
    const [listPage, dashboard] = await Promise.all([
      fetchProjectDetailsPage({ projectId: numericId, pageNumber: 1, pageSize: 10 }),
      fetchSalesDashboard(projectId, date),
    ]);
    return mapProjectDetailsItem(String(numericId), listPage.raw, dashboard);
  })();
}

export { defaultBuildeskProjectId };
