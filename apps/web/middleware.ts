import { type NextRequest, NextResponse } from 'next/server';
import { authenticatedLimiter, publicLimiter, webhookLimiter } from './lib/rate-limit.ts';
import {
  buildLoginRedirectPath,
  readSupabasePublicConfig,
  resolveMiddlewareUserId,
} from './lib/supabase/index.ts';
import {
  TENANT_COOKIE_NAME,
  clearSignedTenantCookie,
  readSignedTenantCookie,
} from './lib/tenant/index.ts';

/**
 * Edge middleware — runs on every request.
 *
 * Responsibilities:
 *   1. Generate X-Request-Id for correlation.
 *   2. Rate limiting (Upstash Redis, 3 tiers).
 *   3. CORS for API routes, respecting CORS_ORIGINS env (deny-all by default).
 *   4. Supabase auth + signed tenant cookie validation for /app/*.
 */

const CORS_HEADER_METHODS = 'GET, POST, PUT, PATCH, DELETE, OPTIONS';
const CORS_HEADER_HEADERS =
  'Content-Type, Authorization, X-Requested-With, X-Api-Key, X-Request-Id';

function allowedOrigins(): Set<string> {
  const raw = process.env['CORS_ORIGINS'] ?? '';
  return new Set(
    raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  );
}

function corsHeaders(origin: string | null): Headers {
  const headers = new Headers();
  const origins = allowedOrigins();
  if (origin && origins.has(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Vary', 'Origin');
    headers.set('Access-Control-Allow-Credentials', 'true');
    headers.set('Access-Control-Allow-Methods', CORS_HEADER_METHODS);
    headers.set('Access-Control-Allow-Headers', CORS_HEADER_HEADERS);
    headers.set('Access-Control-Max-Age', '600');
  }
  return headers;
}

export async function middleware(req: NextRequest) {
  const requestId = req.headers.get('x-request-id') ?? crypto.randomUUID();
  const isApi = req.nextUrl.pathname.startsWith('/api');
  const isWebhook = req.nextUrl.pathname.startsWith('/api/webhooks');
  const isApp = req.nextUrl.pathname.startsWith('/app');

  // --- Rate Limiting ---
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '127.0.0.1';

  const limiter = isWebhook
    ? webhookLimiter
    : isApp
      ? authenticatedLimiter
      : isApi
        ? publicLimiter
        : null;

  const res = NextResponse.next();
  res.headers.set('X-Request-Id', requestId);

  let authenticatedUserId: string | null = null;
  let activeTenantId: string | null = null;

  if (isApp) {
    const supabaseConfig = readSupabasePublicConfig();
    authenticatedUserId = supabaseConfig ? await resolveMiddlewareUserId(req, res, supabaseConfig) : null;

    if (!authenticatedUserId) {
      const redirectUrl = new URL(buildLoginRedirectPath(req.nextUrl.pathname, req.nextUrl.search), req.url);
      const redirect = NextResponse.redirect(redirectUrl);
      redirect.headers.set('X-Request-Id', requestId);
      return redirect;
    }

    const rawTenantCookie = req.cookies.get(TENANT_COOKIE_NAME)?.value;
    const signedTenant = await readSignedTenantCookie(rawTenantCookie, authenticatedUserId);

    if (signedTenant) {
      activeTenantId = signedTenant.tenantId;
      res.headers.set('x-tenant-id', signedTenant.tenantId);
    } else if (rawTenantCookie) {
      clearSignedTenantCookie(res);
    }

    res.headers.set('x-user-id', authenticatedUserId);
  }

  if (limiter) {
    const key = isApp ? (activeTenantId ?? authenticatedUserId ?? ip) : ip;
    const { success, limit, remaining, reset } = await limiter.limit(key);

    if (!success) {
      const retryAfter = Math.ceil((reset - Date.now()) / 1000);
      return new NextResponse('Too Many Requests', {
        status: 429,
        headers: {
          'Retry-After': String(retryAfter),
          'X-RateLimit-Limit': String(limit),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(reset),
          'X-Request-Id': requestId,
        },
      });
    }
  }

  // Preflight for API routes.
  if (isApi && req.method === 'OPTIONS') {
    const origin = req.headers.get('origin');
    const headers = corsHeaders(origin);
    headers.set('X-Request-Id', requestId);
    return new NextResponse(null, { status: 204, headers });
  }

  if (isApi) {
    const origin = req.headers.get('origin');
    const cors = corsHeaders(origin);
    cors.forEach((value, key) => res.headers.set(key, value));
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt).*)'],
};
