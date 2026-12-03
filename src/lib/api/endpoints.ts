import { buildeskRequestUrl } from '@/lib/api/buildesk/config';

/** Postman: {{url}}/GetSalesDashboard?jsonData={"ProjectId":706} */
export const endpoints = {
  salesDashboard: (projectId: number) =>
    buildeskRequestUrl('GetSalesDashboard', { ProjectId: projectId }),
  unitTypewise: (projectId: number) =>
    buildeskRequestUrl('GetDashboardUnitTypewise', { ProjectId: projectId }),
  carpetArea: (projectId: number) =>
    buildeskRequestUrl('GetDashboardCarpetArea', { ProjectId: projectId }),
  unitStatuswise: (projectId: number) =>
    buildeskRequestUrl('GetDashboardUnitStatuswise', { ProjectId: projectId }),
  monthlySales: (projectId: number) =>
    buildeskRequestUrl('GetDashboardMonthlySales', { ProjectId: projectId }),
  projectHeader: (projectId: number) =>
    buildeskRequestUrl('GetDashboardProjectHeader', { ProjectId: projectId }),
  constructionHeader: (projectId: number) =>
    buildeskRequestUrl('GetConstructionDashboardHeader', { ProjectId: projectId }),
};
