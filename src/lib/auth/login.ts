import 'server-only';
import { buildeskApiKey, buildeskUrlBase } from '@/lib/api/buildesk/config';
import { asArray, asRecord, pickNumber, pickString } from '@/lib/api/buildesk/pick';
import type { AuthCompany, AuthSession, AuthUser, LoginResult } from '@/lib/auth/types';

function hostOrigin(): string {
  return buildeskUrlBase().replace(/\/api\/?$/, '');
}

function pickToken(source: Record<string, unknown> | null): string | null {
  if (!source) return null;
  const token = pickString(
    source,
    ['access_token', 'AccessToken', 'Token', 'AuthToken', 'accessToken', 'token'],
    '',
  ).trim();
  return token || null;
}

function pickCompany(source: Record<string, unknown> | null): AuthCompany | null {
  if (!source) return null;

  const nestedCandidates = [
    source,
    asRecord(source.User),
    asRecord(source.Employee),
    asRecord(source.Profile),
    asRecord(source.Company),
    asRecord(source.SubCompany),
    asRecord(source.Organization),
  ].filter(Boolean) as Record<string, unknown>[];

  for (const row of nestedCandidates) {
    const id = String(
      pickNumber(row, [
        'SubCompanyId',
        'CompanyId',
        'OrgId',
        'OrganizationId',
        'TenantId',
        'FirmId',
      ]) ||
        pickString(row, ['SubCompanyId', 'CompanyId', 'FirmId'], '') ||
        '',
    ).trim();
    const name = pickString(
      row,
      [
        'SubCompany',
        'SubCompanyName',
        'CompanyName',
        'Company',
        'OrganizationName',
        'OrgName',
        'TenantName',
        'FirmName',
        'ProjectBy',
      ],
      '',
    ).trim();
    if (id || name) {
      return {
        id: id || name,
        name: name || `Company ${id}`,
      };
    }
  }
  return null;
}

function pickUser(source: Record<string, unknown> | null, loginId: string): AuthUser {
  const row = source ?? {};
  return {
    id: String(pickNumber(row, ['UserId', 'Id', 'EmployeeId']) || loginId),
    loginId,
    name: pickString(row, ['Name', 'FullName', 'DisplayName', 'UserName', 'Username'], loginId).trim(),
    email: pickString(row, ['Email', 'EmailId', 'UserEmail'], '').trim(),
  };
}

function pickProjectIds(source: unknown): string[] {
  const ids = new Set<string>();
  const root = asRecord(source);
  const pools = [
    asArray(source),
    asArray(root?.Projects),
    asArray(root?.ProjectList),
    asArray(root?.ProjectIds),
  ];
  for (const pool of pools) {
    for (const item of pool) {
      if (typeof item === 'number' || typeof item === 'string') {
        const id = String(item).trim();
        if (id && id !== '0') ids.add(id);
        continue;
      }
      const row = asRecord(item);
      if (!row) continue;
      const id = String(pickNumber(row, ['Id', 'ProjectId']) || pickString(row, ['Id', 'ProjectId'], ''));
      if (id && id !== '0') ids.add(id);
    }
  }
  return Array.from(ids);
}

async function requestPasswordToken(username: string, password: string): Promise<string | null> {
  const response = await fetch(`${hostOrigin()}/Token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'password',
      username,
      password,
    }),
    cache: 'no-store',
  });
  const text = await response.text();
  try {
    const json = JSON.parse(text) as Record<string, unknown>;
    return pickToken(json);
  } catch {
    return null;
  }
}

/**
 * Authenticates against Buildesk ERP:
 *   POST {{origin}}/api/Login  { Username, Password }
 */
export async function loginWithErp(loginId: string, password: string): Promise<LoginResult> {
  const username = loginId.trim();
  if (!username || !password) {
    throw new Error('Enter your ERP login ID and password.');
  }

  const payload = {
    Username: username,
    UserName: username,
    LoginId: username,
    Password: password,
    ApiKey: buildeskApiKey(),
  };

  let response: Response;
  try {
    response = await fetch(`${buildeskUrlBase()}/Login`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'network error';
    throw new Error(
      `Unable to reach Buildesk ERP (${detail}). Check your internet connection and try again.`,
    );
  }

  const text = await response.text();
  let envelope: Record<string, unknown> | null = null;
  try {
    envelope = JSON.parse(text) as Record<string, unknown>;
  } catch {
    throw new Error('Buildesk login returned an unexpected response.');
  }

  if (response.status >= 400 || envelope.Success === false) {
    throw new Error(
      pickString(envelope, ['Message', 'error_description', 'error'], 'Login failed. Check your ERP credentials.'),
    );
  }

  const data = envelope.Data;
  const dataRecord = asRecord(data) ?? asRecord(asArray(data)[0]) ?? envelope;
  let accessToken = pickToken(dataRecord) ?? pickToken(envelope);
  if (!accessToken) {
    accessToken = await requestPasswordToken(username, password);
  }

  let company = pickCompany(dataRecord);
  let user = pickUser(dataRecord, username);
  let projectIds = pickProjectIds(data);

  // Enrich from GetCurrentUser when Login payload is sparse.
  if (accessToken && (!company || !user.name || user.name === username)) {
    try {
      const meResponse = await fetch(`${buildeskUrlBase()}/GetCurrentUser`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        cache: 'no-store',
      });
      const meText = await meResponse.text();
      const meJson = JSON.parse(meText) as Record<string, unknown>;
      const meData = asRecord(meJson.Data) ?? asRecord(meJson);
      company = company ?? pickCompany(meData);
      if (meData) user = pickUser(meData, username);
      if (!projectIds.length) projectIds = pickProjectIds(meJson.Data ?? meJson);
    } catch {
      // Keep Login payload as-is.
    }
  }

  let session: AuthSession = {
    user,
    company,
    accessToken,
    projectIds,
    loggedInAt: new Date().toISOString(),
  };

  // Resolve assigned projects via GetProjects (bearer) so dashboards stay scoped.
  try {
    const { listCompanyProjects } = await import('@/lib/auth/companyProjects');
    const scoped = await listCompanyProjects(session);
    if (scoped.length) {
      session = {
        ...session,
        projectIds: scoped.map((project) => project.id),
      };
    }
  } catch {
    // Keep whatever Login / GetCurrentUser already provided.
  }

  if (!session.accessToken && !session.company && session.projectIds.length === 0) {
    throw new Error(
      'Signed in, but no company projects could be resolved for this ERP user.',
    );
  }

  return { session, raw: envelope };
}
