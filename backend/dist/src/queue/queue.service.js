"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueueService = void 0;
const common_1 = require("@nestjs/common");
const bullmq_1 = require("bullmq");
const ioredis_1 = __importDefault(require("ioredis"));
let QueueService = class QueueService {
    constructor() {
        const host = process.env.REDIS_HOST || 'localhost';
        const port = parseInt(process.env.REDIS_PORT || '6379');
        // Initialize Redis connection
        this.connection = new ioredis_1.default({ port, host, maxRetriesPerRequest: null });
        const BullMQ = require('bullmq');
        // Initialize Queue Scheduler
        try {
            const _qs = BullMQ.QueueScheduler ? new BullMQ.QueueScheduler('pdf-generation', { connection: this.connection }) : null;
        }
        catch (e) {
            //
            console.error('Failed to create QueueScheduler:', e);
        }
        this.pdfQueue = new bullmq_1.Queue('pdf-generation', { connection: this.connection });
    }
    async enqueuePdfGeneration(cvId) {
        await this.pdfQueue.add('generate-pdf', { cvId }, { attempts: 3, backoff: { type: 'exponential', delay: 2000 } });
    }
};
exports.QueueService = QueueService;
exports.QueueService = QueueService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], QueueService);
//# sourceMappingURL=queue.service.js.map