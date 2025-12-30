import { Controller, Post, Body, Param, Get, Patch, Delete, UseGuards, ValidationPipe, UsePipes } from '@nestjs/common';
import { CvService } from './cv.service';
import { QueueService } from '../queue/queue.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CreateCvDto } from './dto/create-cv.dto';
import { UpdateCvDto } from './dto/update-cv.dto';


@Controller('cv')
@UseGuards(JwtAuthGuard)
export class CvController {
  constructor(private svc: CvService, private queue: QueueService) {}

  @Post()
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async create(@CurrentUser() user: any, @Body() dto: CreateCvDto) {
    const userId = (user as any)?.sub || (user as any)?.sub;
    const cv = await this.svc.create(userId, dto.title, dto.data, dto.template);
    // enqueue PDF generation job (async)
    await this.queue.enqueuePdfGeneration(cv.id);
    return cv;
  }

  @Get('me')
  async listMine(@CurrentUser() user: any) {
    const userId = (user as any)?.sub;
    return this.svc.findAllByUser(userId);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.svc.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new ValidationPipe({ whitelist: true }))
  async update(@Param('id') id: string, @Body() payload: UpdateCvDto) {
    return this.svc.update(id, payload);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.svc.remove(id);
  }
}