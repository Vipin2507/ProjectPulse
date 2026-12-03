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
import { buildeskGet, toNumericProjectId } from '@/lib/api/buildesk/client';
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
import {
  getAreaStatement as mockArea,
  getParkingInventory as mockParking,
  getProjectOverview as mockOverview,
  getUnitInventory as mockUnits,
} from './mock/overview';
import {
  getCollectionTrend as mockTrend,
  getInstallmentWise as mockInstallments,
} from './mock/collections';
import { getConstructionProgress as mockConstruction } from './mock/construction';
import {
  getOutstandingAgeing as mockAgeing,
  getOutstandingTopCustomers as mockCustomers,
  getOutstandingUnitWise as mockOutstandingUnits,
} from './mock/outstanding';
import { listProjects, requireProject } from './mock/projects';
import { withMock } from './mock/delay';

const useMock = process.env.NEXT_PUBLIC_USE_MOCK === 'true';

const dashboardCache = new Map<string, { at: number; data: unknown }>();
const CACHE_MS = 30_000;

async function fetchSalesDashboard(projectId: string): Promise<unknown> {
  const numericId = toNumericProjectId(projectId);
  const cacheKey = String(numericId);
  const cached = dashboardCache.get(cacheKey);
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.data;

  const data = await buildeskGet<unknown>('GetSalesDashboard', { ProjectId: numericId });
  dashboardCache.set(cacheKey, { at: Date.now(), data });
  return data;
}

async function fetchProjectDetailsList(params?: {
  projectId?: number;
  search?: string;
  pageNumber?: number;
  pageSize?: number;
}): Promise<unknown> {
  return buildeskGet<unknown>('GetProjectDetailsV1', {
    FromDate: 0,
    ToDate: 0,
    PageNumber: params?.pageNumber ?? 1,
    PageSize: params?.pageSize ?? 50,
    ProjectId: params?.projectId ?? 0,
    Keyword: params?.search ?? '',
  });
}

async function overviewFromApi(projectId: string, asOn: string): Promise<ProjectOverviewResponse> {
  const data = await fetchSalesDashboard(projectId);
  return mapSalesDashboardToOverview(String(toNumericProjectId(projectId)), asOn, data);
}

export function getProjects(params: {
  status?: ProjectStatus;
  search?: string;
}): Promise<ProjectSummary[]> {
  if (useMock) return withMock(() => listProjects(params));

  return (async () => {
    const data = await fetchProjectDetailsList({
      search: params.search,
      pageNumber: 1,
      pageSize: 50,
    });
    let rows = mapProjectDetailsList(data);
    if (params.status) rows = rows.filter((project) => project.status === params.status);
    return rows;
  })();
}

export function getProjectOverview(
  projectId: string,
  asOn: string,
): Promise<ProjectOverviewResponse> {
  if (useMock) return mockOverview(projectId, asOn);
  return overviewFromApi(projectId, asOn);
}

export function getUnitInventory(projectId: string, asOn: string): Promise<UnitInventoryRow[]> {
  if (useMock) return mockUnits(projectId, asOn);
  return overviewFromApi(projectId, asOn).then((overview) => overview.unitInventory);
}

export function getParkingInventory(
  projectId: string,
  asOn: string,
): Promise<ParkingInventoryRow[]> {
  if (useMock) return mockParking(projectId, asOn);
  return overviewFromApi(projectId, asOn).then((overview) => overview.parkingInventory);
}

export function getAreaStatement(projectId: string, asOn: string): Promise<AreaStatementRow[]> {
  if (useMock) return mockArea(projectId, asOn);
  return overviewFromApi(projectId, asOn).then((overview) => overview.areaStatement);
}

export function getCollectionTrend(
  projectId: string,
  asOn: string,
): Promise<CollectionTrendPoint[]> {
  if (useMock) return mockTrend(projectId, asOn);
  void asOn;
  return fetchSalesDashboard(projectId).then((data) => mapCollectionTrend(unwrapDataRoot(data)));
}

export function getInstallmentWise(projectId: string, asOn: string): Promise<InstallmentRow[]> {
  if (useMock) return mockInstallments(projectId, asOn);
  void asOn;
  return fetchSalesDashboard(projectId).then((data) => mapInstallments(unwrapDataRoot(data)));
}

export function getOutstandingTopCustomers(
  projectId: string,
  asOn: string,
  limit: number,
): Promise<OutstandingCustomerRow[]> {
  if (useMock) return mockCustomers(projectId, asOn, limit);
  void asOn;
  return fetchSalesDashboard(projectId).then((data) =>
    mapOutstandingCustomers(unwrapDataRoot(data)).slice(0, limit),
  );
}

export function getOutstandingUnitWise(
  projectId: string,
  asOn: string,
): Promise<OutstandingUnitRow[]> {
  if (useMock) return mockOutstandingUnits(projectId, asOn);
  void asOn;
  return fetchSalesDashboard(projectId).then((data) => mapOutstandingUnits(unwrapDataRoot(data)));
}

export function getOutstandingAgeing(projectId: string, asOn: string): Promise<AgeingBucket[]> {
  if (useMock) return mockAgeing(projectId, asOn);
  void asOn;
  return fetchSalesDashboard(projectId).then((data) => mapAgeing(unwrapDataRoot(data)));
}

export function getConstructionProgress(projectId: string): Promise<ConstructionProgress> {
  if (useMock) return mockConstruction(projectId);
  return overviewFromApi(projectId, new Date().toISOString().slice(0, 10)).then((overview) =>
    overview.construction.stages.length ? overview.construction : emptyConstruction(),
  );
}

export function getProjectDetails(projectId: string): Promise<ProjectDetails> {
  if (useMock) return withMock(() => requireProject(projectId));
  return (async () => {
    const numericId = toNumericProjectId(projectId);
    const [listData, dashboard] = await Promise.all([
      fetchProjectDetailsList({ projectId: numericId, pageSize: 10 }),
      fetchSalesDashboard(projectId),
    ]);
    return mapProjectDetailsItem(String(numericId), listData, dashboard);
  })();
}

export { defaultBuildeskProjectId };
