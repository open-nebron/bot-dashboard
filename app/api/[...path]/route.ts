import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function resolveUpstreamUrl(segments: string[], search: string): string | null {
  if (segments.length === 0) return null;
  const [service, ...rest] = segments;
  const subPath = rest.join('/');

  const authUrl = (process.env.AUTH_URL || 'http://localhost:4001').replace(/\/+$/, '');
  const coreUrl = (process.env.CORE_URL || 'http://localhost:4002').replace(/\/+$/, '');
  const spacesUrl = (process.env.SPACES_URL || 'http://localhost:4005').replace(/\/+$/, '');
  const botsUrl = (process.env.BOT_GATEWAY_URL || 'http://localhost:4009').replace(/\/+$/, '');

  let base: string | null = null;
  switch (service) {
    case 'auth':
      base = `${authUrl}/auth${subPath ? `/${subPath}` : ''}`;
      break;
    case 'core':
      base = `${coreUrl}${subPath ? `/${subPath}` : ''}`;
      break;
    case 'spaces':
      base = `${spacesUrl}${subPath ? `/${subPath}` : ''}`;
      break;
    case 'bots':
      base = `${botsUrl}${subPath ? `/${subPath}` : ''}`;
      break;
    default:
      return null;
  }

  return `${base}${search}`;
}

async function handleProxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> | { path: string[] } }
): Promise<Response> {
  const resolved = await context.params;
  const target = resolveUpstreamUrl(resolved.path || [], request.nextUrl.search);
  if (!target) {
    return NextResponse.json({ error: { code: 'not_found', message: 'Unknown API prefix' } }, { status: 404 });
  }

  const headers = new Headers();
  const forwardHeaderNames = ['authorization', 'content-type', 'cookie', 'accept', 'x-internal-token'];
  for (const name of forwardHeaderNames) {
    const val = request.headers.get(name);
    if (val) headers.set(name, val);
  }

  const hasBody = !['GET', 'HEAD'].includes(request.method.toUpperCase());
  const body = hasBody ? await request.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body: body && body.byteLength > 0 ? body : undefined,
      cache: 'no-store',
    });

    const responseHeaders = new Headers();
    const contentType = upstream.headers.get('content-type');
    if (contentType) responseHeaders.set('content-type', contentType);
    const setCookie = upstream.headers.get('set-cookie');
    if (setCookie) responseHeaders.set('set-cookie', setCookie);

    if (upstream.status === 204) {
      return new NextResponse(null, { status: 204, headers: responseHeaders });
    }

    const payload = await upstream.arrayBuffer();
    return new NextResponse(payload, {
      status: upstream.status,
      headers: responseHeaders,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upstream service unavailable';
    return NextResponse.json(
      { error: { code: 'bad_gateway', message } },
      { status: 502 }
    );
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
