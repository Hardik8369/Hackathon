import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  findById(id: string | number) {
    const numericId = Number(id);
    if (!Number.isSafeInteger(numericId) || numericId < 1) return Promise.resolve(null);
    return this.users.findOneBy({ id: numericId });
  }

  async getProfile(id: number) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async updateProfile(id: number, changes: { name?: string; school?: string | null; major?: string | null }) {
    const user = await this.getProfile(id);
    Object.assign(user, changes);
    return this.users.save(user);
  }
}
