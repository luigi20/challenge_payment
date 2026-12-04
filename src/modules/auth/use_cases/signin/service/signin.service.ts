import { Refresh_Tokens } from '@modules/auth/refresh_token/shared/models/refresh-tokens';
import { IRefreshTokensRepository } from '@modules/auth/refresh_token/shared/repositories/abstract_class/irefresh-tokens-repository';
import { IUserRepository } from '@modules/auth/user/shared/repositories/abstract_class/IUser-repository';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AppError } from '@utils/app_error';
import { generateHash } from '@utils/functions';
import argon2 from 'argon2';

interface ISignInRequest {
  email: string;
  password: string;
}

export interface ISelectEntityResponse {
  access_token: string;
  refresh_token: string;
}

@Injectable()
export class SignInService {
  constructor(
    private readonly user_repository: IUserRepository,
    private readonly jwt_service: JwtService,
    private readonly refresh_token_repository: IRefreshTokensRepository,
  ) {}

  public async execute({
    email,
    password,
  }: ISignInRequest): Promise<ISelectEntityResponse> {
    const normalizedEmail = email.toLowerCase().trim();
    const user = await this.user_repository.find_by_email(normalizedEmail);
    if (!user) throw new AppError('Credenciais inválidas', 401);
    if (user.status.toLowerCase() !== 'ativo')
      throw new AppError('Credenciais inválidas', 401);
    const validPassword = await argon2.verify(user.password_hash, password);
    if (!validPassword) throw new AppError('Credenciais inválidas', 401);
    const token = this.jwt_service.sign(
      {
        sub: user.id,
        email: user.email,
        name: user.name,
        type: 'access',
        iss: 'saas-auth',
      },
      {
        expiresIn: '15m',
      },
    );
    const refresh_token = this.jwt_service.sign(
      {
        sub: user.id,
        email: user.email,
        name: user.name,
        type: 'refresh',
        iss: 'saas-auth',
      },
      {
        expiresIn: '7d',
      },
    );
    const token_hash = generateHash(refresh_token);
    const refreshToken = new Refresh_Tokens({
      user_id: user.id,
      token_hash,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      revoked_at: false,
    });
    await this.refresh_token_repository.create(refreshToken);
    return {
      access_token: token,
      refresh_token: refresh_token,
    };
  }
}
