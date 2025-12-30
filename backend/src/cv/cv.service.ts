import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CvService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, title: string, data: any, template = 'default') {
    return this.prisma.cV.create({
      data: { userId, title, data, template }
    });
  }

  async findAllByUser(userId: string) {
    return this.prisma.cV.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, createdAt: true, updatedAt: true, pdfUrl: true }
    });
  }

  async findOne(id: string) {
    return this.prisma.cV.findUnique({ where: { id } });
  }

  async update(id: string, payload: any) {
    return this.prisma.cV.update({ where: { id }, data: payload });
  }

  async remove(id: string) {
    await this.prisma.cV.delete({ where: { id } });
    return { success: true };
  }
}