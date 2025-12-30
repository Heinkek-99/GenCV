import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import type { Secret } from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService) {}

  async register(email: string, password: string) {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new UnauthorizedException('Email already exists');
    const hash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: { email, password: hash }
    });
    return this.signToken(user.id, user.email);
  }

  async validateUser(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.password) return null;
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return null;
    const { password: _p, ...rest } = user as any;
    return rest;
  }

  // signToken(userId: string, email: string) {
  //   const secret = process.env.JWT_SECRET || 'change_this_secret';
  //   const expiresIn = process.env.JWT_EXPIRES_IN || '3600s';
  //   const token = jwt.sign({ sub: userId, email }, secret as Secret, { expiresIn });   
  //   return { access_token: token };
  // }


  signToken(userId: string, email: string) {
    const secret = process.env.JWT_SECRET || 'change_this_secret';
    const expiresIn = process.env.JWT_EXPIRES_IN || '3600s';
    // bypass strict TS overloads for jwt.sign in dev/build
    const token = (jwt as any).sign({ sub: userId, email }, secret as any, { expiresIn });
    return { access_token: token };
  }


  async login(email: string, password: string) {
    const user = await this.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    return this.signToken(user.id, user.email);
  }

  verify(token: string) {
    try {
      const secret = process.env.JWT_SECRET || 'change_this_secret';
      return jwt.verify(token, secret as any);
    } catch (e) {
      return null;
    }
  }
}