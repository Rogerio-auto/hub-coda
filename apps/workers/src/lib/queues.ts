/**
 * Canonical list of BullMQ queue names. Keep in sync with processors.
 * Workers in apps/workers consume; the web app in apps/web produces.
 */
export const QUEUES = {
  LEAD_INGEST: 'lead.ingest',
  WABA_SEND: 'waba.send',
  WABA_SYNC_TEMPLATES: 'waba.sync-templates',
  GROUP_SEND: 'group.send',
  WEBHOOK_OUT: 'webhook.out',
  CALENDLY_SYNC: 'calendly.sync',
  AUDIT_FLUSH: 'audit.flush',
} as const;

export type QueueName = (typeof QUEUES)[keyof typeof QUEUES];

export const ALL_QUEUES = Object.values(QUEUES);
