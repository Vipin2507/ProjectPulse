/** Buildesk ERP uses `?jsonData={...}` on almost every GET. */
export function buildeskEndpoint(
  name: string,
  jsonData: Record<string, string | number | boolean | null | undefined>,
): string {
  const payload: Record<string, unknown> = {};
  Object.entries(jsonData).forEach(([key, value]) => {
    if (value !== undefined) payload[key] = value;
  });
  const params = new URLSearchParams({ jsonData: JSON.stringify(payload) });
  return `${name}?${params.toString()}`;
}

export const endpoints = {
  salesDashboard: (projectId: number) =>
    buildeskEndpoint('GetSalesDashboard', { ProjectId: projectId }),
  unitTypewise: (projectId: number) =>
    buildeskEndpoint('GetDashboardUnitTypewise', { ProjectId: projectId }),
  carpetArea: (projectId: number) =>
    buildeskEndpoint('GetDashboardCarpetArea', { ProjectId: projectId }),
  unitStatuswise: (projectId: number) =>
    buildeskEndpoint('GetDashboardUnitStatuswise', { ProjectId: projectId }),
  monthlySales: (projectId: number) =>
    buildeskEndpoint('GetDashboardMonthlySales', { ProjectId: projectId }),
  projectHeader: (projectId: number) =>
    buildeskEndpoint('GetDashboardProjectHeader', { ProjectId: projectId }),
  constructionHeader: (projectId: number) =>
    buildeskEndpoint('GetConstructionDashboardHeader', { ProjectId: projectId }),
};
