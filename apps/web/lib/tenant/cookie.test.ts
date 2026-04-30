import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createSignedTenantCookie, readSignedTenantCookie } from './cookie.ts';

const primarySecret = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const rotatedSecret = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';

describe('tenant cookie', () => {
  const previousTenantSecrets = process.env['TENANT_COOKIE_SECRETS'];
  const previousAuthSecret = process.env['AUTH_SECRET'];

  beforeEach(() => {
    process.env['TENANT_COOKIE_SECRETS'] = primarySecret;
    process.env['AUTH_SECRET'] = '';
  });

  afterEach(() => {
    if (previousTenantSecrets === undefined) {
      delete process.env['TENANT_COOKIE_SECRETS'];
    } else {
      process.env['TENANT_COOKIE_SECRETS'] = previousTenantSecrets;
    }

    if (previousAuthSecret === undefined) {
      delete process.env['AUTH_SECRET'];
    } else {
      process.env['AUTH_SECRET'] = previousAuthSecret;
    }
  });

  it('creates and validates a signed cookie for the same user', async () => {
    const cookie = await createSignedTenantCookie({
      tenantId: 'tenant-1',
      userId: 'user-1',
      nowMs: 1_000,
    });

    expect(cookie).toBeTruthy();

    const parsed = await readSignedTenantCookie(cookie, 'user-1', 2_000);
    expect(parsed).not.toBeNull();
    expect(parsed?.tenantId).toBe('tenant-1');
    expect(parsed?.userId).toBe('user-1');
  });

  it('rejects cookies for a different user', async () => {
    const cookie = await createSignedTenantCookie({
      tenantId: 'tenant-1',
      userId: 'user-1',
    });

    const parsed = await readSignedTenantCookie(cookie, 'user-2');
    expect(parsed).toBeNull();
  });

  it('rejects tampered signatures', async () => {
    const cookie = await createSignedTenantCookie({
      tenantId: 'tenant-1',
      userId: 'user-1',
    });

    expect(cookie).toBeTruthy();

    const parts = cookie?.split('.') ?? [];
    const payload = parts[0] ?? '';
    const tamperedPayload = `${payload.slice(0, -1)}${payload.endsWith('A') ? 'B' : 'A'}`;
    const tampered = `${tamperedPayload}.${parts[1]}`;

    const parsed = await readSignedTenantCookie(tampered, 'user-1');
    expect(parsed).toBeNull();
  });

  it('rejects expired cookies', async () => {
    const cookie = await createSignedTenantCookie({
      tenantId: 'tenant-1',
      userId: 'user-1',
      nowMs: 0,
      maxAgeSeconds: 1,
    });

    const parsed = await readSignedTenantCookie(cookie, 'user-1', 5_000);
    expect(parsed).toBeNull();
  });

  it('accepts cookies signed by a rotated secret', async () => {
    process.env['TENANT_COOKIE_SECRETS'] = primarySecret;
    const cookie = await createSignedTenantCookie({
      tenantId: 'tenant-1',
      userId: 'user-1',
    });

    process.env['TENANT_COOKIE_SECRETS'] = `${rotatedSecret},${primarySecret}`;
    const parsed = await readSignedTenantCookie(cookie, 'user-1');

    expect(parsed).not.toBeNull();
    expect(parsed?.tenantId).toBe('tenant-1');
  });
});
