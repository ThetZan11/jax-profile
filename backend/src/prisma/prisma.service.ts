import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  __jaxPrisma?: PrismaClient;
};

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({
      log:
        process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    });

    if (process.env.VERCEL === '1') {
      if (globalForPrisma.__jaxPrisma) {
        return globalForPrisma.__jaxPrisma as PrismaService;
      }
      globalForPrisma.__jaxPrisma = this;
    }
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    // Keep pooled connections alive across warm Vercel serverless invocations
    if (process.env.VERCEL !== '1') {
      await this.$disconnect();
    }
  }
}
