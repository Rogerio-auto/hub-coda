export const TRPC_DOMAIN_ROUTERS = [
  'auth',
  'me',
  'leads',
  'tags',
  'segments',
  'campaigns',
  'integrations',
  'audit',
] as const;

export type TrpcDomainRouter = (typeof TRPC_DOMAIN_ROUTERS)[number];
