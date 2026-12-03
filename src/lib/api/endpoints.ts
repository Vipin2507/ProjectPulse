/** Relative proxy paths — ApiKey is injected by /api/buildesk. */
export const endpoints = {
  salesDashboard: (projectId: number) =>
    `/api/buildesk/GetSalesDashboard?jsonData=${encodeURIComponent(JSON.stringify({ ProjectId: projectId }))}`,
  unitTypewise: (projectId: number) =>
    `/api/buildesk/GetDashboardUnitTypewise?jsonData=${encodeURIComponent(JSON.stringify({ ProjectId: projectId }))}`,
  carpetArea: (projectId: number) =>
    `/api/buildesk/GetDashboardCarpetArea?jsonData=${encodeURIComponent(JSON.stringify({ ProjectId: projectId }))}`,
  unitStatuswise: (projectId: number) =>
    `/api/buildesk/GetDashboardUnitStatuswise?jsonData=${encodeURIComponent(JSON.stringify({ ProjectId: projectId }))}`,
  monthlySales: (projectId: number) =>
    `/api/buildesk/GetDashboardMonthlySales?jsonData=${encodeURIComponent(JSON.stringify({ ProjectId: projectId }))}`,
  projectHeader: (projectId: number) =>
    `/api/buildesk/GetDashboardProjectHeader?jsonData=${encodeURIComponent(JSON.stringify({ ProjectId: projectId }))}`,
  constructionHeader: (projectId: number) =>
    `/api/buildesk/GetConstructionDashboardHeader?jsonData=${encodeURIComponent(JSON.stringify({ ProjectId: projectId }))}`,
};
