import { Injectable } from '@nestjs/common';
import { Queue} from 'bullmq';
import Redis from 'ioredis';

@Injectable()
export class QueueService {
  private connection: Redis;
  private pdfQueue: Queue;
  private scheduler: any | undefined;

  constructor() {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = parseInt(process.env.REDIS_PORT || '6379');
    
    // Initialize Redis connection
    this.connection = new Redis({port, host, maxRetriesPerRequest:null} as any);
    const BullMQ = require('bullmq');
    // Initialize Queue Scheduler
    try {
      const _qs = BullMQ.QueueScheduler ? new BullMQ.QueueScheduler('pdf-generation', { connection: this.connection } as any) : null;
    } catch (e) {
      //
      console.error('Failed to create QueueScheduler:', e);
    }
    this.pdfQueue = new Queue('pdf-generation', { connection: this.connection } as any);
  }
  async enqueuePdfGeneration(cvId: string) {
    await this.pdfQueue.add('generate-pdf', { cvId }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
  }
}