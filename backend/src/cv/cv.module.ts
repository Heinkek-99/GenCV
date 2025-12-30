import { Module } from '@nestjs/common';
import { CvService } from './cv.service';
import { CvController } from './cv.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { QueueModule } from '../queue/queue.module';
import { AuthModule } from '../auth/auth.module';


@Module({
  imports: [QueueModule, AuthModule],
  providers: [CvService, PrismaService],
  controllers: [CvController]
})
export class CvModule {}