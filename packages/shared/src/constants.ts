/**
 * Hub — Shared constants.
 * Single source of truth for role/enum values used across DB, API, and UI.
 */

export const ROLES = ['owner', 'admin', 'operator', 'viewer'] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_HIERARCHY: Record<Role, number> = {
  owner: 4,
  admin: 3,
  operator: 2,
  viewer: 1,
};

export const CHANNELS = ['waba', 'group'] as const;
export type Channel = (typeof CHANNELS)[number];

export const CAMPAIGN_STATUSES = [
  'draft',
  'scheduled',
  'running',
  'completed',
  'failed',
  'canceled',
] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];

export const DELIVERY_STATUSES = [
  'queued',
  'sent',
  'delivered',
  'read',
  'replied',
  'failed',
] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export const LEAD_SOURCES = [
  'lp',
  'group',
  'import',
  'manual',
  'calendly',
  'gather',
  'api',
  'n8n',
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEGAL_BASES = ['consent', 'legitimate_interest', 'contract'] as const;
export type LegalBasis = (typeof LEGAL_BASES)[number];

export const INTEGRATION_PROVIDERS = [
  'calendly',
  'gather',
  'coda',
  'meta_waba',
  'evolution',
  'n8n',
] as const;
export type IntegrationProvider = (typeof INTEGRATION_PROVIDERS)[number];

export const EVENT_TYPES = [
  'group.joined',
  'group.left',
  'lp.submitted',
  'campaign.sent',
  'campaign.delivered',
  'campaign.read',
  'campaign.replied',
  'calendly.scheduled',
  'calendly.canceled',
  'gather.invited',
  'lead.merged',
  'lead.anonymized',
] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const WABA_TEMPLATE_CATEGORIES = ['MARKETING', 'UTILITY', 'AUTHENTICATION'] as const;
export type WabaTemplateCategory = (typeof WABA_TEMPLATE_CATEGORIES)[number];

export const WABA_TEMPLATE_STATUSES = [
  'APPROVED',
  'PENDING',
  'REJECTED',
  'PAUSED',
  'DISABLED',
] as const;
export type WabaTemplateStatus = (typeof WABA_TEMPLATE_STATUSES)[number];

/** Idempotency TTL for webhook dedupe (24h). */
export const WEBHOOK_IDEMPOTENCY_TTL_SEC = 86_400;

/** Default WABA throttle (messages per minute, overridable per campaign). */
export const DEFAULT_WABA_THROTTLE_PER_MIN = 20;

/** Default Evolution group throttle (messages per minute). */
export const DEFAULT_EVOLUTION_THROTTLE_PER_MIN = 12;

/** Jitter range applied between Evolution group messages (ms). */
export const EVOLUTION_SEND_JITTER_MS = { min: 0, max: 15_000 } as const;

/** Invite token TTL (48h). */
export const INVITE_TOKEN_TTL_SEC = 60 * 60 * 48;
