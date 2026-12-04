import { IRefreshTokensRepository } from '@modules/auth/refresh_token/shared/repositories/abstract_class/irefresh-tokens-repository';
import { Injectable } from '@nestjs/common';
import { AppError } from '@utils/app_error';
import { generateHash } from '@utils/functions';

@Injectable()
export class LogoutService {
  constructor(
    private readonly refreshTokenRepository: IRefreshTokensRepository,
  ) {}

  async execute(refresh_token: string): Promise<void> {
    const token_hash = generateHash(refresh_token);
    const token = await this.refreshTokenRepository.find_by_hash(token_hash);
    if (!token) throw new AppError('Token inválido');
    await this.refreshTokenRepository.update_revoked(token);
  }
}
