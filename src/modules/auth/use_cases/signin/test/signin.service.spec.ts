import { InMemoryRefreshTokensRepository } from '@modules/auth/refresh_token/shared/repositories/test/in-memory-refresh-tokens-repository';
import { InMemoryUserRepository } from '@modules/auth/user/shared/repositories/test/in-memory-user-repository';
import { JwtService } from '@nestjs/jwt';
import { AppError } from '@utils/app_error';
import * as argon2 from 'argon2';
import { SignInService } from '../service/signin.service';
import { makeUser } from '@modules/auth/user/shared/models/test/user-factory';

jest.mock('argon2', () => ({
  verify: jest.fn(),
}));

describe('SignInService (Unit)', () => {
  let sut: SignInService;
  let userRepository: InMemoryUserRepository;
  let refreshTokensRepository: InMemoryRefreshTokensRepository;
  let jwtService: jest.Mocked<Pick<JwtService, 'sign'>>;
  const mockedArgon2Verify = argon2.verify as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    userRepository = new InMemoryUserRepository();
    refreshTokensRepository = new InMemoryRefreshTokensRepository();

    jwtService = {
      sign: jest.fn(),
    };

    sut = new SignInService(
      userRepository,
      jwtService as unknown as JwtService,
      refreshTokensRepository,
    );
  });

  it('deve autenticar usuário ativo, normalizar e-mail e persistir refresh_token', async () => {
    userRepository.list_users.push(
      makeUser({
        id: 'user-1',
        props: {
          email: 'luiz@example.com',
          name: 'Luiz',
          password_hash: 'hashed-password',
          status: 'ATIVO',
        },
      }),
    );

    mockedArgon2Verify.mockResolvedValue(true);
    jwtService.sign
      .mockReturnValueOnce('access-token-jwt')
      .mockReturnValueOnce('refresh-token-jwt');

    const beforeSignIn = Date.now();
    const result = await sut.execute({
      email: '  LUIZ@EXAMPLE.COM  ',
      password: 'SecretPassword123!',
    });
    const afterSignIn = Date.now();

    expect(mockedArgon2Verify).toHaveBeenCalledWith(
      'hashed-password',
      'SecretPassword123!',
    );

    expect(jwtService.sign).toHaveBeenNthCalledWith(
      1,
      {
        sub: 'user-1',
        email: 'luiz@example.com',
        name: 'Luiz',
        type: 'access',
        iss: 'saas-auth',
      },
      { expiresIn: '15m' },
    );

    expect(jwtService.sign).toHaveBeenNthCalledWith(
      2,
      {
        sub: 'user-1',
        email: 'luiz@example.com',
        name: 'Luiz',
        type: 'refresh',
        iss: 'saas-auth',
      },
      { expiresIn: '7d' },
    );

    expect(refreshTokensRepository.list_refresh_tokens).toHaveLength(1);
    const savedToken = refreshTokensRepository.list_refresh_tokens[0];
    expect(savedToken.user_id).toBe('user-1');
    expect(savedToken.token_hash).toBeTruthy();
    expect(savedToken.token_hash).not.toBe('refresh-token-jwt');
    expect(savedToken.revoked_at).toBe(false);

    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    expect(savedToken.expires_at.getTime()).toBeGreaterThanOrEqual(
      beforeSignIn + sevenDaysMs,
    );
    expect(savedToken.expires_at.getTime()).toBeLessThanOrEqual(
      afterSignIn + sevenDaysMs,
    );

    expect(result).toEqual({
      access_token: 'access-token-jwt',
      refresh_token: 'refresh-token-jwt',
    });
  });

  it('deve lançar AppError 401 se o usuário não for encontrado', async () => {
    await expect(
      sut.execute({
        email: 'naoexiste@example.com',
        password: 'AnyPassword123!',
      }),
    ).rejects.toEqual(new AppError('Credenciais inválidas', 401));

    expect(mockedArgon2Verify).not.toHaveBeenCalled();
    expect(jwtService.sign).not.toHaveBeenCalled();
    expect(refreshTokensRepository.list_refresh_tokens).toHaveLength(0);
  });

  it('deve lançar AppError 401 se o status do usuário não for ativo', async () => {
    userRepository.list_users.push(
      makeUser({
        id: 'user-2',
        props: {
          email: 'inativo@example.com',
          name: 'Inativo',
          password_hash: 'hashed-password',
          status: 'INATIVO',
        },
      }),
    );

    await expect(
      sut.execute({
        email: 'inativo@example.com',
        password: 'SecretPassword123!',
      }),
    ).rejects.toEqual(new AppError('Credenciais inválidas', 401));

    expect(mockedArgon2Verify).not.toHaveBeenCalled();
    expect(jwtService.sign).not.toHaveBeenCalled();
    expect(refreshTokensRepository.list_refresh_tokens).toHaveLength(0);
  });

  it('deve lançar AppError 401 se a senha for inválida', async () => {
    userRepository.list_users.push(
      makeUser({
        id: 'user-3',
        props: {
          email: 'luiz@example.com',
          name: 'Luiz',
          password_hash: 'hashed-password',
          status: 'ativo',
        },
      }),
    );
    mockedArgon2Verify.mockResolvedValue(false);
    await expect(
      sut.execute({
        email: 'luiz@example.com',
        password: 'WrongPassword',
      }),
    ).rejects.toEqual(new AppError('Credenciais inválidas', 401));

    expect(jwtService.sign).not.toHaveBeenCalled();
    expect(refreshTokensRepository.list_refresh_tokens).toHaveLength(0);
  });
});
