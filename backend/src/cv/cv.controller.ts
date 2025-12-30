import { Controller, Post, Body, Param, Get, Patch, Delete } from '@nestjs/common';
import { CvService } from './cv.service';
import { QueueService } from '../queue/queue.service';

class CreateCvDto {
  userId!: string;
  title!: string;
  data: any;
  template?: string;
}

@Controller('cv')
export class CvController {
  constructor(private svc: CvService, private queue: QueueService) {}

  @Post()
  async create(@Body() dto: CreateCvDto) {
    const cv = await this.svc.create(dto.userId, dto.title, dto.data, dto.template);
    // enqueue PDF generation job (async)
    await this.queue.enqueuePdfGeneration(cv.id);
    return cv;
  }

  @Get('user/:userId')
  async list(@Param('userId') userId: string) {
    return this.svc.findAllByUser(userId);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.svc.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() payload: any) {
    return this.svc.update(id, payload);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}