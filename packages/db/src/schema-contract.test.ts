import { describe, expect, it } from 'vitest';
import {
  apiKeys,
  auditLog,
  campaignDeliveries,
  campaigns,
  integrations,
  invites,
  landingPages,
  landingSubmissions,
  leadEvents,
  leadTags,
  leads,
  memberships,
  tags,
  tenants,
  users,
  wabaTemplates,
  webhookSubscriptions,
  whatsappGroups,
  whatsappInstances,
} from './schema/index.ts';

describe('db schema contracts', () => {
  it('exports all foundational tables', () => {
    expect(tenants).toBeDefined();
    expect(users).toBeDefined();
    expect(memberships).toBeDefined();
    expect(invites).toBeDefined();
    expect(leads).toBeDefined();
    expect(tags).toBeDefined();
    expect(leadTags).toBeDefined();
    expect(leadEvents).toBeDefined();
    expect(whatsappInstances).toBeDefined();
    expect(whatsappGroups).toBeDefined();
    expect(wabaTemplates).toBeDefined();
    expect(campaigns).toBeDefined();
    expect(campaignDeliveries).toBeDefined();
    expect(landingPages).toBeDefined();
    expect(landingSubmissions).toBeDefined();
    expect(integrations).toBeDefined();
    expect(apiKeys).toBeDefined();
    expect(webhookSubscriptions).toBeDefined();
    expect(auditLog).toBeDefined();
  });

  it('keeps tenant scoping explicit on all multi-tenant tables', () => {
    const scopedTables = [
      memberships,
      invites,
      leads,
      tags,
      leadEvents,
      whatsappInstances,
      whatsappGroups,
      wabaTemplates,
      campaigns,
      campaignDeliveries,
      landingPages,
      landingSubmissions,
      integrations,
      apiKeys,
      webhookSubscriptions,
      auditLog,
    ];

    for (const table of scopedTables) {
      expect(table).toHaveProperty('tenantId');
    }

    expect(leadTags).toHaveProperty('leadId');
    expect(leadTags).toHaveProperty('tagId');
  });
});