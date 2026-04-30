import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ALL_QUEUES } from './lib/queues.ts';
import { getEnv } from './lib/env.ts';

const env = getEnv();

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        url: env.REDIS_URL,
        maxRetriesPerRequest: null,
        enableReadyCheck: false,
      },
      defaultJobOptions: {
        attempts: 5,
        backoff: { type: 'exponential', delay: 2_000 },
        removeOnComplete: { count: 1_000, age: 7 * 24 * 3_600 },
        removeOnFail: { count: 5_000, age: 30 * 24 * 3_600 },
      },
    }),
    ...ALL_QUEUES.map((name) => BullModule.registerQueue({ name })),
  ],
})
export class AppModule {}
