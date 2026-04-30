import type { NextConfig } from 'next';

/**
 * Hub — Next.js configuration.
 *
 * Security headers are defined here and applied to every response. `output:
 * 'standalone'` is REQUIRED by the production Dockerfile — it emits a
 * self-contained server that doesn't need node_modules at runtime.
 */

const isProd = process.env.NODE_ENV === 'production';
const publicSupabaseUrl = process.env['NEXT_PUBLIC_SUPABASE_URL'];

const cspDirectives: Record<string, string[]> = {
  'default-src': ["'self'"],
  // Next's inline bootstrap needs 'self' + the script-src hashes it emits.
  // In dev, allow eval for HMR; never in prod.
  'script-src': isProd
    ? ["'self'", "'strict-dynamic'", 'https:']
    : ["'self'", "'unsafe-eval'", "'unsafe-inline'"],
  'style-src': ["'self'", "'unsafe-inline'"], // Tailwind emits inline style attrs
  'img-src': ["'self'", 'data:', 'blob:', 'https:'],
  'font-src': ["'self'", 'data:'],
  'connect-src': [
    "'self'",
    ...(publicSupabaseUrl ? [publicSupabaseUrl] : []),
    'https://*.supabase.co',
    'wss://*.supabase.co',
  ],
  'frame-ancestors': ["'none'"],
  'base-uri': ["'self'"],
  'form-action': ["'self'"],
  'object-src': ["'none'"],
  'upgrade-insecure-requests': [],
};

function cspString(): string {
  return Object.entries(cspDirectives)
    .map(([k, v]) => (v.length ? `${k} ${v.join(' ')}` : k))
    .join('; ');
}

const config: NextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    typedRoutes: true,
  },
  transpilePackages: ['@hub/ui', '@hub/shared', '@hub/db'],
  // Security headers — applied to every route.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: cspString() },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
    ];
  },
  // Block dangerous rewrites. Keep explicit.
  async redirects() {
    return [];
  },
};

export default config;
