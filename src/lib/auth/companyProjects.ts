import 'server-only';
import { buildeskRequestUrl, buildeskUrlBase, withApiKey } from '@/lib/api/buildesk/config';
import { mapProjectDetailsList } from '@/lib/api/buildesk/mapSalesDashboard';
import { asArray, asRecord, pickNumber, pickString } from '@/lib/api/buildesk/pick';
import type { BuildeskEnvelope } from '@/lib/api/buildesk/types';
import type { AuthSession } from '@/lib/auth/types';
import type { ProjectSummary } from '@/types/project';

const PAGE_SIZE = 200;

function authHeaders(session: AuthSession): HeadersInit {
  const headers: HeadersInit = { Accept: 'application/json' };
  if (session.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return headers;
}

async function fetchJson(url: string, session: AuthSession): Promise<unknown> {
  const response = await fetch(url, {
    method: 'GET',
    headers: authHeaders(session),
    cache: 'no-store',
  });
  const text = await response.text();
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error('Unable to load projects from Buildesk.');
  }
}

/** User-scoped project list — requires the ERP bearer token from Login/Token. */
async function fetchAssignedProjects(session: AuthSession): Promise<unknown[] | null> {
  if (!session.accessToken) return null;

  const attempts = [
    `${buildeskUrlBase()}/GetProjects`,
    `${buildeskUrlBase()}/GetProjects?jsonData=${encodeURIComponent(JSON.stringify({}))}`,
  ];

  for (const url of attempts) {
    try {
      const json = await fetchJson(url, session);
      const record = asRecord(json);
      if (record?.Success === false) continue;
      const rows = asArray(record?.Data ?? json);
      if (rows.length) return rows;
    } catch {
      // try next shape
    }
  }
  return [];
}

async function fetchDetailsPage(
  session: AuthSession,
  pageNumber: number,
): Promise<BuildeskEnvelope<unknown>> {
  // Prefer bearer-only when logged in — ApiKey switches Buildesk to the shared catalog.
  const url = session.accessToken
    ? `${buildeskUrlBase()}/GetProjectDetailsV1?jsonData=${encodeURIComponent(
        JSON.stringify({
          FromDate: 0,
          ToDate: 0,
          PageNumber: pageNumber,
          PageSize: PAGE_SIZE,
          ProjectId: 0,
          Keyword: '',
        }),
      )}`
    : buildeskRequestUrl('GetProjectDetailsV1', {
        FromDate: 0,
        ToDate: 0,
        PageNumber: pageNumber,
        PageSize: PAGE_SIZE,
        ProjectId: 0,
        Keyword: '',
      });

  const json = await fetchJson(url, session);
  const envelope = json as BuildeskEnvelope<unknown>;
  if (envelope.Success === false) {
    throw new Error(envelope.Message || 'Unable to load projects from Buildesk.');
  }
  return envelope;
}

function companyMatches(row: Record<string, unknown>, session: AuthSession): boolean {
  if (session.projectIds.length) {
    const id = String(pickNumber(row, ['Id', 'ProjectId']) || '');
    return session.projectIds.includes(id);
  }

  const company = session.company;
  if (!company) return false;

  const rowCompanyId = String(
    pickNumber(row, ['SubCompanyId', 'CompanyId']) ||
      pickString(row, ['SubCompanyId', 'CompanyId'], '') ||
      '',
  ).trim();
  const rowCompanyName = pickString(row, ['SubCompany', 'ProjectBy', 'CompanyName'], '')
    .trim()
    .toLowerCase();

  if (company.id && rowCompanyId && company.id === rowCompanyId) return true;
  if (company.name && rowCompanyName && company.name.trim().toLowerCase() === rowCompanyName) {
    return true;
  }
  return false;
}

function dedupe(projects: ProjectSummary[]): ProjectSummary[] {
  const seen = new Set<string>();
  return projects.filter((project) => {
    if (seen.has(project.id)) return false;
    seen.add(project.id);
    return true;
  });
}

/** Loads projects for the signed-in ERP user (company / assignment scoped). */
export async function listCompanyProjects(session: AuthSession): Promise<ProjectSummary[]> {
  // 1) Preferred: GetProjects with the user's bearer token (already assignment-scoped).
  const assigned = await fetchAssignedProjects(session);
  if (assigned && assigned.length) {
    return dedupe(mapProjectDetailsList(assigned));
  }

  if (!session.company && session.projectIds.length === 0) {
    return [];
  }

  // 2) Fallback: page GetProjectDetailsV1 and filter by company / allow-list.
  const first = await fetchDetailsPage(session, 1);
  const pagination = asRecord(first.Pagination as Record<string, unknown> | null);
  const total = Number(pagination?.Count ?? 0);
  const pages = Math.max(1, Math.ceil((Number.isFinite(total) ? total : PAGE_SIZE) / PAGE_SIZE));

  const rawRows: unknown[] = [];
  if (Array.isArray(first.Data)) rawRows.push(...first.Data);

  for (let page = 2; page <= pages; page += 1) {
    const next = await fetchDetailsPage(session, page);
    if (Array.isArray(next.Data)) rawRows.push(...next.Data);
    if (!Array.isArray(next.Data) || next.Data.length === 0) break;
  }

  const scoped = rawRows.filter((item) => {
    const row = asRecord(item);
    return row ? companyMatches(row, session) : false;
  });

  return dedupe(mapProjectDetailsList(scoped));
}
