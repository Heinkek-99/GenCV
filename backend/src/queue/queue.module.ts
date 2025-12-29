import { Injectable } from '@nestjs/common';
import { Queue, QueueScheduler } from 'bullmq';
import IORedis from 'ioredis';

@Injectable()
export class QueueService {
  private connection: IORedis.Redis;
  private pdfQueue: Queue;
  private scheduler: QueueScheduler;

  constructor() {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = parseInt(process.env.REDIS_PORT || '6379');
    this.connection = new IORedis(port, host);
    this.pdfQueue = new Queue('pdf-generation', { connection: this.connection });
    this.scheduler = new QueueScheduler('pdf-generation', { connection: this.connection });
  }

  async enqueuePdfGeneration(cvId: string) {
    await this.pdfQueue.add('generate-pdf', { cvId }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
  }
}