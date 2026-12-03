/** Buildesk ERP API envelope (all /api/* endpoints). */
export interface BuildeskEnvelope<T = unknown> {
  Success: boolean;
  Message: string | null;
  Description: string | null;
  Data: T;
  Pagination: unknown;
  Totals: unknown;
}

/** Loose sales-dashboard payload — field names vary by tenant/version. */
export type BuildeskSalesDashboardData = Record<string, unknown> | unknown[] | null;
