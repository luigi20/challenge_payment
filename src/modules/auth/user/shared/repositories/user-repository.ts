import { Injectable } from '@nestjs/common';
import { PrismaService } from 'infra/database/prisma/prisma.service';
import { IUserRepository } from './abstract_class/IUser-repository';
import { User } from '../models/user';
import { UserMapper } from '@infra/database/prisma/mappers/UserMapper';

@Injectable()
class UserRepository implements IUserRepository {
  constructor(private prisma: PrismaService) {}
  async update_last_login_at(id: string, last_login_at: Date): Promise<void> {
    await this.prisma.getPrismaClient().user.update({
      where: {
        id: id,
      },
      data: {
        last_login_at: last_login_at,
      },
    });
  }
  async find_by_email(email: string): Promise<User | null> {
    const user = await this.prisma.getPrismaClient().user.findUnique({
      where: {
        email: email,
      },
    });
    if (!user) return null;
    return UserMapper.toDomain(user);
  }

  async find_by_id(id: string): Promise<User | null> {
    const user = await this.prisma.getPrismaClient().user.findUnique({
      where: {
        id: id,
      },
    });
    if (!user) return null;
    return UserMapper.toDomain(user);
  }
  async create(data: User): Promise<void> {
    const raw = UserMapper.toPrisma(data);
    await this.prisma.getPrismaClient().user.create({
      data: raw,
    });
  }

  async update(data: User): Promise<void> {
    const raw = UserMapper.toPrisma(data);
    await this.prisma.getPrismaClient().user.update({
      where: {
        id: raw.id,
      },
      data: raw,
    });
  }
}

export { UserRepository };
