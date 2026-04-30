import { z } from 'zod';
import {
  CAMPAIGN_STATUSES,
  CHANNELS,
  DELIVERY_STATUSES,
  INTEGRATION_PROVIDERS,
  LEAD_SOURCES,
  LEGAL_BASES,
  ROLES,
} from '../constants.ts';
import { normalizePhone } from '../phone/normalize.ts';

/** E.164 branded phone schema (validates AND normalizes). */
export const phoneE164Schema = z
  .string()
  .trim()
  .min(1, 'Telefone é obrigatório')
  .transform((value, ctx) => {
    const result = normalizePhone(value);
    if (!result.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Telefone inválido (${result.reason})`,
      });
      return z.NEVER;
    }
    return result.e164;
  });

export const optionalPhoneE164Schema = z
  .string()
  .optional()
  .transform((value, ctx) => {
    if (!value) return undefined;
    const result = normalizePhone(value);
    if (!result.ok) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Telefone inválido (${result.reason})`,
      });
      return z.NEVER;
    }
    return result.e164;
  });

export const emailSchema = z.string().trim().toLowerCase().email('E-mail inválido');

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug muito curto')
  .max(48, 'Slug muito longo')
  .regex(/^[a-z0-9][a-z0-9-]*[a-z0-9]$/, 'Slug deve ser kebab-case');

export const tenantIdSchema = z.string().uuid('tenant_id inválido');
export const userIdSchema = z.string().uuid('user_id inválido');
export const leadIdSchema = z.string().uuid('lead_id inválido');

export const roleSchema = z.enum(ROLES);
export const channelSchema = z.enum(CHANNELS);
export const campaignStatusSchema = z.enum(CAMPAIGN_STATUSES);
export const deliveryStatusSchema = z.enum(DELIVERY_STATUSES);
export const leadSourceSchema = z.enum(LEAD_SOURCES);
export const legalBasisSchema = z.enum(LEGAL_BASES);
export const integrationProviderSchema = z.enum(INTEGRATION_PROVIDERS);

/** Lead create input — used by tRPC, ingest API, and import CSV. */
const leadCreateBaseSchema = z.object({
  fullName: z.string().trim().min(1).max(200).optional(),
  phone: optionalPhoneE164Schema,
  email: emailSchema.optional(),
  firstSource: leadSourceSchema,
  legalBasis: legalBasisSchema.default('consent'),
  tags: z.array(z.string().uuid()).default([]),
  customFields: z.record(z.unknown()).default({}),
});
export const leadCreateSchema = leadCreateBaseSchema.refine(
  (v) => Boolean(v.phone || v.email),
  { message: 'Lead precisa de telefone ou e-mail', path: ['phone'] },
);
export type LeadCreateInput = z.infer<typeof leadCreateSchema>;

export const leadUpdateSchema = leadCreateBaseSchema
  .omit({ firstSource: true })
  .partial();
export type LeadUpdateInput = z.infer<typeof leadUpdateSchema>;

/** Audience query schema — shared by AudienceBuilder UI and worker. */
export const audienceQuerySchema = z.object({
  includeTagIds: z.array(z.string().uuid()).min(1, 'Ao menos 1 tag'),
  excludeTagIds: z.array(z.string().uuid()).default([]),
  filters: z
    .object({
      source: z.array(leadSourceSchema).optional(),
      createdAfter: z.string().datetime().optional(),
      createdBefore: z.string().datetime().optional(),
    })
    .default({}),
});
export type AudienceQueryInput = z.infer<typeof audienceQuerySchema>;

/** Pagination — reusable. */
export const paginationSchema = z.object({
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().min(1).max(200).default(50),
});
export type PaginationInput = z.infer<typeof paginationSchema>;
