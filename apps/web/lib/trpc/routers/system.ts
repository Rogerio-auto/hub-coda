import { z } from 'zod';
import { createTrpcRouter, publicProcedure } from '../server.ts';

const pingInputSchema = z
  .object({
    echo: z.string().trim().min(1).max(120).optional(),
  })
  .optional();

export const systemRouter = createTrpcRouter({
  ping: publicProcedure.input(pingInputSchema).query(({ ctx, input }) => {
    return {
      ok: true,
      requestId: ctx.requestId,
      echo: input?.echo ?? null,
      timestamp: new Date().toISOString(),
    };
  }),
});
