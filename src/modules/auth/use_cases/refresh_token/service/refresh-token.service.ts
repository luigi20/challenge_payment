import { IUserRepository } from '@modules/auth/user/shared/repositories/abstract_class/IUser-repository';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppError } from '@utils/app_error';

interface IMFATokenPayload {
  sub: string;
  email: string;
  name: string;
  type: string;
  iss: string;
}

@Injectable()
export class RefreshTokenService {
  constructor(
    private readonly jwt_service: JwtService,
    private readonly user_repository: IUserRepository,
  ) {}

  async execute(refresh_token: string): Promise<{ access_token: string }> {
    let payload: IMFATokenPayload;
    try {
      payload = this.jwt_service.verify<IMFATokenPayload>(refresh_token);
    } catch {
      throw new AppError('Token inválido ou expirado', 401);
    }
    if (payload?.type !== 'refresh') throw new AppError('Token inválido');
    const user_exists = await this.user_repository.find_by_id(payload.sub);
    if (!user_exists) throw new AppError('Credenciais inválidas', 401);
    const access_token = this.jwt_service.sign(
      {
        sub: user_exists.id,
        email: user_exists.email,
        name: user_exists.name,
        type: 'access',
        iss: 'saas-auth',
      },
      {
        expiresIn: '15m',
      },
    );
    return { access_token };
  }
}
