import type { NextResponse } from 'next/server';

export const TENANT_COOKIE_NAME = '__tenant';
const TENANT_COOKIE_VERSION = 1;
export const TENANT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

interface TenantCookiePayload {
  v: number;
  tenantId: string;
  userId: string;
  iat: number;
  exp: number;
}

interface TenantCookieInput {
  tenantId: string;
  userId: string;
  nowMs?: number;
  maxAgeSeconds?: number;
}

function encodeBase64Url(value: string): string {
  const base64 = btoa(value);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const padded = `${normalized}${padding}`;
  return atob(padded);
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  const padded = `${normalized}${padding}`;
  const binary = atob(padded);

  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function readTenantCookieSecrets(): string[] {
  const raw = process.env['TENANT_COOKIE_SECRETS'] ?? process.env['AUTH_SECRET'] ?? '';
  return raw
    .split(',')
    .map((secret) => secret.trim())
    .filter((secret) => secret.length >= 32);
}

async function createHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function createSignature(payload: string, secret: string): Promise<string> {
  const key = await createHmacKey(secret);
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload));
  return bytesToBase64Url(new Uint8Array(signed));
}

async function verifySignature(payload: string, signature: string, secret: string): Promise<boolean> {
  const key = await createHmacKey(secret);
  const signatureBytes = base64UrlToBytes(signature);
  return crypto.subtle.verify('HMAC', key, signatureBytes, new TextEncoder().encode(payload));
}

function buildPayload(input: TenantCookieInput): TenantCookiePayload {
  const nowMs = input.nowMs ?? Date.now();
  const nowSec = Math.floor(nowMs / 1000);
  const maxAgeSeconds = input.maxAgeSeconds ?? TENANT_COOKIE_MAX_AGE_SECONDS;

  return {
    v: TENANT_COOKIE_VERSION,
    tenantId: input.tenantId,
    userId: input.userId,
    iat: nowSec,
    exp: nowSec + maxAgeSeconds,
  };
}

function parsePayload(rawPayload: string): TenantCookiePayload | null {
  try {
    const decoded = decodeBase64Url(rawPayload);
    const parsed = JSON.parse(decoded) as Partial<TenantCookiePayload>;

    if (
      parsed.v !== TENANT_COOKIE_VERSION ||
      typeof parsed.tenantId !== 'string' ||
      typeof parsed.userId !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }

    return {
      v: parsed.v,
      tenantId: parsed.tenantId,
      userId: parsed.userId,
      iat: parsed.iat,
      exp: parsed.exp,
    };
  } catch {
    return null;
  }
}

export async function createSignedTenantCookie(input: TenantCookieInput): Promise<string | null> {
  const [activeSecret] = readTenantCookieSecrets();
  if (!activeSecret) {
    return null;
  }

  const payload = buildPayload(input);
  const payloadJson = JSON.stringify(payload);
  const encodedPayload = encodeBase64Url(payloadJson);
  const signature = await createSignature(encodedPayload, activeSecret);

  return `${encodedPayload}.${signature}`;
}

export async function readSignedTenantCookie(
  value: string | null | undefined,
  expectedUserId: string,
  nowMs?: number,
): Promise<TenantCookiePayload | null> {
  if (!value) {
    return null;
  }

  const [rawPayload, signature] = value.split('.');
  if (!rawPayload || !signature) {
    return null;
  }

  const payload = parsePayload(rawPayload);
  if (!payload) {
    return null;
  }

  const nowSec = Math.floor((nowMs ?? Date.now()) / 1000);
  if (payload.exp <= nowSec) {
    return null;
  }

  if (payload.userId !== expectedUserId) {
    return null;
  }

  const secrets = readTenantCookieSecrets();
  for (const secret of secrets) {
    const isValid = await verifySignature(rawPayload, signature, secret);
    if (isValid) {
      return payload;
    }
  }

  return null;
}

export async function setSignedTenantCookie(
  response: NextResponse,
  input: TenantCookieInput,
): Promise<void> {
  const cookieValue = await createSignedTenantCookie(input);
  if (!cookieValue) {
    return;
  }

  response.cookies.set(TENANT_COOKIE_NAME, cookieValue, {
    ...buildTenantCookieOptions(input.maxAgeSeconds),
  });
}

export function clearSignedTenantCookie(response: NextResponse): void {
  response.cookies.set(TENANT_COOKIE_NAME, '', {
    ...buildTenantCookieOptions(),
    maxAge: 0,
  });
}

export function buildTenantCookieOptions(maxAgeSeconds = TENANT_COOKIE_MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env['NODE_ENV'] === 'production',
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
