import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function upstreamBase(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || 'https://buildeskerp.azurewebsites.net').replace(
    /\/$/,
    '',
  );
}

async function proxy(request: NextRequest, path: string[]) {
  const endpoint = path.join('/');
  const incoming = request.nextUrl.searchParams;
  const upstream = new URL(`${upstreamBase()}/api/${endpoint}`);
  incoming.forEach((value, key) => upstream.searchParams.set(key, value));

  const headers = new Headers();
  headers.set('Accept', 'application/json');

  // Server-only auth — never expose BUILDESK_AUTH_TOKEN to the browser.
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
