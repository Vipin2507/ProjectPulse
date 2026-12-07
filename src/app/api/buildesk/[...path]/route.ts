import { NextRequest, NextResponse } from 'next/server';
import { buildeskApiKey, buildeskUrlBase, withApiKey } from '@/lib/api/buildesk/config';
import { getServerSession } from '@/lib/auth/session';

export const dynamic = 'force-dynamic';

function unauthorized(message: string) {
  return NextResponse.json(
    {
      Success: false,
      Message: message,
      Description: null,
      Data: null,
      Pagination: null,
      Totals: null,
    },
    { status: 401 },
  );
}

function forbidden(message: string) {
  return NextResponse.json(
    {
      Success: false,
      Message: message,
      Description: null,
      Data: null,
      Pagination: null,
      Totals: null,
    },
    { status: 403 },
  );
}

/**
 * Proxies browser calls to Buildesk.
 *
 * When the customer session has an ERP bearer token, that token is forwarded and
 * ApiKey is NOT injected (ApiKey forces the shared tenant catalog and hides the
 * user's real projects / dashboards).
 *
 * Without a bearer token, ApiKey is injected as before.
 */
async function proxy(request: NextRequest, path: string[]) {
  const session = getServerSession();
  if (!session) {
    return unauthorized('Authentication required');
  }

  const useBearer = Boolean(session.accessToken);
  if (!useBearer) {
    try {
      buildeskApiKey();
    } catch (error) {
      return unauthorized(error instanceof Error ? error.message : 'BUILDESK_API_KEY missing');
    }
  }

  const endpoint = path.join('/');
  const upstream = new URL(`${buildeskUrlBase()}/${endpoint}`);

  const incomingJson = request.nextUrl.searchParams.get('jsonData');
  let payload: Record<string, unknown> = {};
  if (incomingJson) {
    try {
      payload = JSON.parse(incomingJson) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        {
          Success: false,
          Message: 'Invalid jsonData',
          Description: null,
          Data: null,
          Pagination: null,
          Totals: null,
        },
        { status: 400 },
      );
    }
  }

  const rawProjectId = payload.ProjectId;
  if (rawProjectId != null && rawProjectId !== '' && Number(rawProjectId) !== 0) {
    const projectId = String(rawProjectId);
    if (session.projectIds.length > 0 && !session.projectIds.includes(projectId)) {
      return forbidden('This project is outside your company workspace.');
    }
  }

  request.nextUrl.searchParams.forEach((value, key) => {
    if (key !== 'jsonData') upstream.searchParams.set(key, value);
  });

  const jsonPayload = useBearer ? payload : withApiKey(payload);
  if (incomingJson || Object.keys(jsonPayload).length) {
    upstream.searchParams.set('jsonData', JSON.stringify(jsonPayload));
  }

  const headers: HeadersInit = { Accept: 'application/json' };
  if (session.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(upstream.toString(), {
      method: 'GET',
      headers,
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json(
      {
        Success: false,
        Message: 'Unable to reach Buildesk ERP',
        Description: null,
        Data: null,
        Pagination: null,
        Totals: null,
      },
      { status: 502 },
    );
  }

  const text = await response.text();
  return new NextResponse(text, {
    status: response.status,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/json',
      'Cache-Control': 'no-store',
    },
  });
}

export async function GET(
  request: NextRequest,
  context: { params: { path: string[] } },
) {
  return proxy(request, context.params.path);
}
