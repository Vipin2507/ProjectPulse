import { NextRequest, NextResponse } from 'next/server';
import { buildeskUrlBase } from '@/lib/api/buildesk/config';

export const dynamic = 'force-dynamic';

/**
 * Proxies browser calls to Buildesk:
 *   /api/buildesk/GetSalesDashboard?jsonData={"ProjectId":706}
 * → {{url}}/GetSalesDashboard?jsonData={"ProjectId":706}
 */
async function proxy(request: NextRequest, path: string[]) {
  const endpoint = path.join('/');
  const upstream = new URL(`${buildeskUrlBase()}/${endpoint}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    upstream.searchParams.set(key, value);
  });

  const headers = new Headers();
  headers.set('Accept', 'application/json');

  const token = process.env.BUILDESK_AUTH_TOKEN || process.env.NEXT_PUBLIC_BUILDESK_AUTH_TOKEN;
  if (token) {
    headers.set('Authorization', token.startsWith('Bearer ') ? token : `Bearer ${token}`);
    headers.set('Token', token.replace(/^Bearer\s+/i, ''));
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
