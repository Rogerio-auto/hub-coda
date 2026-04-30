import { type CountryCode, parsePhoneNumberFromString } from 'libphonenumber-js';

/**
 * Normalize an arbitrary phone string to strict E.164, BR-aware.
 *
 * Why E.164: it's the only unambiguous canonical form and the primary dedupe
 * key for leads. WhatsApp (Evolution + WABA) also requires E.164 input.
 */
export type PhoneNormalizationResult =
  | {
      ok: true;
      e164: string;
      countryCode: CountryCode;
      nationalNumber: string;
      type: 'mobile' | 'fixed_or_mobile' | 'other';
    }
  | {
      ok: false;
      reason: 'empty' | 'invalid' | 'not_mobile' | 'too_short' | 'too_long';
      input: string;
    };

const BR_MOBILE_LENGTH_WITH_DDD = 11; // 9 + 8 digits
const BR_FIXED_LENGTH_WITH_DDD = 10;

export function normalizePhone(
  input: string | null | undefined,
  defaultCountry: CountryCode = 'BR',
): PhoneNormalizationResult {
  if (!input || !input.trim()) {
    return { ok: false, reason: 'empty', input: input ?? '' };
  }

  const raw = input.trim();
  const cleaned = raw.replace(/[^\d+]/g, '');

  if (cleaned.length === 0) return { ok: false, reason: 'empty', input: raw };

  // BR heuristics: prefix +55 when the input looks like a bare BR number.
  let candidate = cleaned;
  if (defaultCountry === 'BR' && !candidate.startsWith('+')) {
    if (/^\d{10,11}$/.test(candidate)) {
      candidate = `+55${candidate}`;
    } else if (/^55\d{10,11}$/.test(candidate)) {
      candidate = `+${candidate}`;
    }
  }

  const parsed = parsePhoneNumberFromString(candidate, defaultCountry);
  if (!parsed) return { ok: false, reason: 'invalid', input: raw };
  if (!parsed.isValid()) {
    const n = parsed.nationalNumber.length;
    if (n < 8) return { ok: false, reason: 'too_short', input: raw };
    if (n > 15) return { ok: false, reason: 'too_long', input: raw };
    return { ok: false, reason: 'invalid', input: raw };
  }

  // For BR, enforce mobile-or-equivalent to match WhatsApp expectations.
  if (parsed.country === 'BR') {
    const nationalLen = parsed.nationalNumber.length;
    if (nationalLen !== BR_MOBILE_LENGTH_WITH_DDD && nationalLen !== BR_FIXED_LENGTH_WITH_DDD) {
      return { ok: false, reason: 'invalid', input: raw };
    }
    const phoneType = parsed.getType();
    if (phoneType && phoneType !== 'MOBILE' && phoneType !== 'FIXED_LINE_OR_MOBILE') {
      return { ok: false, reason: 'not_mobile', input: raw };
    }
  }

  const phoneType = parsed.getType();
  const type: 'mobile' | 'fixed_or_mobile' | 'other' =
    phoneType === 'MOBILE'
      ? 'mobile'
      : phoneType === 'FIXED_LINE_OR_MOBILE'
        ? 'fixed_or_mobile'
        : 'other';

  return {
    ok: true,
    e164: parsed.number,
    countryCode: parsed.country as CountryCode,
    nationalNumber: parsed.nationalNumber,
    type,
  };
}

/**
 * Convert WhatsApp JID (e.g. "5511999999999@s.whatsapp.net") to E.164.
 * Returns null if it can't be parsed.
 */
export function jidToE164(jid: string): string | null {
  const digitsOnly = jid.split('@')[0]?.replace(/[^\d]/g, '') ?? '';
  if (!digitsOnly) return null;
  const result = normalizePhone(`+${digitsOnly}`);
  return result.ok ? result.e164 : null;
}
