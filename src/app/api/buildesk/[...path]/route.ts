import { NextRequest, NextResponse } from 'next/server';
import { buildeskApiKey, buildeskUrlBase, withApiKey } from '@/lib/api/buildesk/config';

export const dynamic = 'force-dynamic';

/**
 * Proxies browser calls to Buildesk and injects ApiKey into jsonData:
 *   /api/buildesk/GetSalesDashboard?jsonData={"ProjectId":704}
 * → {{url}}/GetSalesDashboard?jsonData={"ProjectId":704,"ApiKey":"..."}
 */
async function proxy(request: NextRequest, path: string[]) {
  try {
    buildeskApiKey();
  } catch (error) {
    return NextResponse.json(
      {
        Success: false,
        Message: error instanceof Error ? error.message : 'BUILDESK_API_KEY missing',
        Description: null,
        Data: null,
        Pagination: null,
        Totals: null,
      },
      { status: 401 },
    );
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

  // Merge any other query params except jsonData.
  request.nextUrl.searchParams.forEach((value, key) => {
    if (key !== 'jsonData') upstream.searchParams.set(key, value);
  });
  upstream.searchParams.set('jsonData', JSON.stringify(withApiKey(payload)));

  let response: Response;
  try {
    response = await fetch(upstream.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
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
