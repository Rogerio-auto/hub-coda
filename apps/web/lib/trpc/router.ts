import type { AnyRouter } from '@trpc/server';
import {
  type TrpcDomainRouter,
  auditRouter,
  authRouter,
  campaignsRouter,
  integrationsRouter,
  leadsRouter,
  meRouter,
  segmentsRouter,
  systemRouter,
  tagsRouter,
} from './routers/index.ts';
import { createTrpcRouter } from './server.ts';

const domainRouters = {
  auth: authRouter,
  me: meRouter,
  leads: leadsRouter,
  tags: tagsRouter,
  segments: segmentsRouter,
  campaigns: campaignsRouter,
  integrations: integrationsRouter,
  audit: auditRouter,
} as const satisfies Record<TrpcDomainRouter, AnyRouter>;

export const appRouter = createTrpcRouter({
  system: systemRouter,
  ...domainRouters,
});

export type AppRouter = typeof appRouter;
