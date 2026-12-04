import { User } from '@modules/auth/user/shared/models/user';
import { User as PrismaUser } from '@infra/database/prisma/generated/prisma/client';
export class UserMapper {
  static toPrisma(user: User) {
    return {
      id: user.id,
      email: user.email,
      last_login_at: user.last_login_at,
      name: user.name,
      password_hash: user.password_hash,
      status: user.status,
      created_at: user.created_at,
      updated_at: user.updated_at,
    };
  }

  static toDomain(raw: PrismaUser): User {
    return new User(
      {
        email: raw.email,
        name: raw.name,
        status: raw.status,
        password_hash: raw.password_hash,
        last_login_at: raw.last_login_at,
        created_at: raw.created_at,
        updated_at: raw.updated_at,
      },
      raw.id,
    );
  }
}
