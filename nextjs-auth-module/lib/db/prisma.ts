import * as PrismaModule from '@prisma/client';

const PrismaClientClass: any =
  (PrismaModule as any).PrismaClient ||
  (PrismaModule as any).default?.PrismaClient ||
  PrismaModule;

const globalForPrisma = global as unknown as { prisma: any };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClientClass({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
