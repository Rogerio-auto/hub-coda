import { describe, expect, it } from 'vitest';
import { jidToE164, normalizePhone } from './normalize.ts';

describe('normalizePhone — BR', () => {
  it.each([
    ['11999998888', '+5511999998888'],
    ['(11) 99999-8888', '+5511999998888'],
    ['11 9 9999-8888', '+5511999998888'],
    ['+55 11 99999-8888', '+5511999998888'],
    ['5511999998888', '+5511999998888'],
    ['+5511999998888', '+5511999998888'],
  ])('normalizes %s → %s', (input, expected) => {
    const res = normalizePhone(input);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.e164).toBe(expected);
  });

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['abc', 'empty'],
  ])('rejects empty-ish %s → %s', (input, reason) => {
    const res = normalizePhone(input);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.reason).toBe(reason);
  });

  it.each([
    '119',
    '+1',
    '+99',
  ])('rejects garbage %s', (input) => {
    const res = normalizePhone(input);
    expect(res.ok).toBe(false);
  });

  it('rejects BR numbers that are too short to dial', () => {
    const res = normalizePhone('11999');
    expect(res.ok).toBe(false);
  });

  it('handles null and undefined safely', () => {
    expect(normalizePhone(null).ok).toBe(false);
    expect(normalizePhone(undefined).ok).toBe(false);
  });
});

describe('normalizePhone — non-BR', () => {
  it('normalizes US numbers when country hint is US', () => {
    const res = normalizePhone('+1 415 555 1234', 'US');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.e164).toBe('+14155551234');
      expect(res.countryCode).toBe('US');
    }
  });

  it('reports countryCode + nationalNumber for valid numbers', () => {
    const res = normalizePhone('+5511999998888');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.countryCode).toBe('BR');
      expect(res.nationalNumber).toBe('11999998888');
      expect(['mobile', 'fixed_or_mobile', 'other']).toContain(res.type);
    }
  });
});

describe('jidToE164', () => {
  it('extracts E.164 from a WhatsApp JID', () => {
    expect(jidToE164('5511999998888@s.whatsapp.net')).toBe('+5511999998888');
  });

  it('extracts E.164 from a group member JID', () => {
    expect(jidToE164('5511987654321@c.us')).toBe('+5511987654321');
  });

  it('returns null for invalid JIDs', () => {
    expect(jidToE164('not-a-jid')).toBe(null);
    expect(jidToE164('@s.whatsapp.net')).toBe(null);
  });
});
