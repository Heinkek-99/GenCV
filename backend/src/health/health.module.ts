import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  imports: [],
  controllers: [HealthController],
  providers: [PrismaService],
  exports: []
})
export class HealthModule {}