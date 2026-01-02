import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import Redis from 'ioredis';

@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  async check() {
    let db = 'ok';
    try {
      // simple query to verify DB connectivity
      await this.prisma.$queryRaw`SELECT 1`;
    } catch (e) {
      db = 'error';
    }

    let redis = 'ok';
    try {
      const r = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        maxRetriesPerRequest: null
      } as any);
      await r.ping();
      r.disconnect();
    } catch (e) {
      redis = 'error';
    }

    const status = db === 'ok' && redis === 'ok' ? 'ok' : 'degraded';
    return { status, checks: { db, redis }, timestamp: new Date().toISOString() };
  }
}