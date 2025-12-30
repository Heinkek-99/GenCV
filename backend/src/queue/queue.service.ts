import { Injectable } from '@nestjs/common';
import { Queue} from 'bullmq';
import Redis from 'ioredis';

@Injectable()
export class QueueService {
  private connection: any;
  private pdfQueue: Queue;

  constructor() {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = parseInt(process.env.REDIS_PORT || '6379');
    this.connection = new Redis(port, host);
    const BullMQ = require('bullmq');
    try {
      const _qs = BullMQ.QueueScheduler ? new BullMQ.QueueScheduler('pdf-generation', { connection: this.connection }) : null;
    } catch (e) {
      console.error('Failed to create QueueScheduler:', e);
    }
    this.pdfQueue = new BullMQ.Queue('pdf-generation', { connection: this.connection });
  }
  async enqueuePdfGeneration(cvId: string) {
    await this.pdfQueue.add('generate-pdf', { cvId }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
  }
}