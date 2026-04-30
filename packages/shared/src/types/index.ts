export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ConsentEvidence {
  ip: string | null;
  userAgent: string | null;
  at: string;
  sourceUrl: string | null;
  policyVersion: string;
}

export interface UtmParams {
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
  gclid?: string;
  fbclid?: string;
  referrer?: string;
}

export interface TemplateVariable {
  index: number;
  name: string;
  example: string;
}

export interface AudienceQuery {
  includeTagIds: string[];
  excludeTagIds?: string[];
  filters?: {
    source?: string[];
    createdAfter?: string;
    createdBefore?: string;
  };
}

export interface CampaignPayload {
  // WABA
  templateName?: string;
  templateLanguage?: string;
  templateVariables?: Record<number, string>;
  variableMapping?: Record<number, string>; // maps template var index → lead field path
  // Group
  text?: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'document';
  groupRemoteJids?: string[];
}

export type Brand<T, B extends string> = T & { __brand: B };
export type TenantId = Brand<string, 'TenantId'>;
export type UserId = Brand<string, 'UserId'>;
export type LeadId = Brand<string, 'LeadId'>;
export type CampaignId = Brand<string, 'CampaignId'>;
