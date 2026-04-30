# Copilot Instructions — Hub (Coda Comunidade)

## Project

Multi-tenant platform for lead management, WhatsApp campaigns (WABA + Evolution API), landing pages, and integrations. Domain: `hub.codacomunidade.com`.

## Architecture

Turborepo monorepo with pnpm workspaces:
- `apps/web` — Next.js 15 (App Router, RSC, Server Actions, tRPC)
- `apps/workers` — NestJS standalone (BullMQ jobs, no HTTP)
- `packages/db` — Drizzle ORM schemas + migrations + Supabase Postgres
- `packages/ui` — Design system (@hub/ui): shadcn/ui reestilizado, OKLCH tokens, CVA
- `packages/shared` — Zod schemas, phone normalizer, types, Pino logger
- `packages/config` — Shared Biome, TypeScript, Tailwind configs

## Stack

TypeScript strict, Next.js 15, React 19, Tailwind v4, shadcn/ui + Radix, Framer Motion, tRPC, NestJS, BullMQ, Supabase (Postgres + Auth + Storage + Realtime), Drizzle ORM, Zod, Biome, Vitest, Pino, Upstash Redis.

## Code Style

- Biome is the sole linter/formatter. Never use ESLint or Prettier.
- Single quotes, trailing commas, semicolons always, line width 100.
- `.ts`/`.tsx` files only — never `.js`/`.jsx`.
- TypeScript `strict: true`, zero `any`, `noUncheckedIndexedAccess: true`.
- Imports organized by Biome. Don't manually reorder.

## Database Rules

- Every multi-tenant table MUST have `tenant_id` and RLS policy.
- Use Drizzle ORM for all queries — no raw SQL unless strictly necessary.
- Migrations via `pnpm db:generate` + `pnpm db:migrate`. Never `db push` in prod.
- `audit_log` is append-only: INSERT only, no UPDATE/DELETE.

## Validation

- Zod on every boundary: tRPC inputs, webhooks, workers, forms.
- Shared schemas live in `@hub/shared/schemas`.
- Never trust external data without Zod validation.

## Security

- Zero hardcoded secrets. Everything via env vars.
- HMAC-SHA256 on all incoming webhooks with timestamp ≤ 5min.
- Cookies: httpOnly, secure, sameSite=lax.
- Non-root Docker containers. Multi-stage builds.
- CSP headers strict. Rate limiting via Upstash.

## Design System

- OKLCH tokens only — never hex/rgb in code. Use CSS variables from `DESIGN_SYSTEM.md`.
- Fonts: Geist Sans (UI), Geist Mono (code), Fraunces (display editorial only).
- Body text: 13px. Grid base: 4px. Accent: `oklch(0.82 0.17 85)`.
- Components: shadcn/ui skeleton fully restyled. CVA for variants.
- Icons: Lucide outlined 18px.
- Accessibility: WCAG 2.2 AA minimum. Focus ring always visible.

## Testing

- Vitest for all tests. Never Jest.
- Minimum coverage: 80% statements, 100% for `@hub/shared`.
- No task is complete without tests.

## Logging

- Use Pino logger from `@hub/shared/logger`. Never `console.log`.
- Always include context: `tenant_id`, `request_id`, `user_id`.

## Don't

- Don't use `any`, `as any`, `@ts-ignore`.
- Don't create `.js`/`.jsx` files.
- Don't use hex/rgb colors — use CSS tokens.
- Don't skip RLS policies on new tables.
- Don't skip audit log on sensitive mutations.
- Don't leave TODO comments — create tasks in `TASKS.md`.
- Don't use `fetch` for external APIs — use typed clients in `@hub/shared/clients`.
