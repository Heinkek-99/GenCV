import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private svc: UsersService) {}

  @Get(':id')
  async get(@Param('id') id: string) {
    const user = await this.svc.findById(id);
    if (!user) return { error: 'not found' };
    return { id: user.id, email: user.email, createdAt: user.createdAt };
  }
}