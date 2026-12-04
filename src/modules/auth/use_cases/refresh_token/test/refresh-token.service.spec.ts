import { JwtService } from '@nestjs/jwt';
import { AppError } from '@utils/app_error';
import { RefreshTokenService } from '../service/refresh-token.service';
import { InMemoryUserRepository } from '@modules/auth/user/shared/repositories/test/in-memory-user-repository';
import { makeUser } from '@modules/auth/user/shared/models/test/user-factory';

describe('RefreshTokenService (Unit)', () => {
  let sut: RefreshTokenService;
  let userRepository: InMemoryUserRepository;
  let jwtService: jest.Mocked<Pick<JwtService, 'verify' | 'sign'>>;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();

    jwtService = {
      verify: jest.fn(),
      sign: jest.fn(),
    };

    sut = new RefreshTokenService(
      jwtService as unknown as JwtService,
      userRepository,
    );
  });

  it('deve gerar um novo access_token quando o refresh_token e o usuário forem válidos', async () => {
    userRepository.list_users.push(
      makeUser({
        id: 'user-123',
        props: {
          email: 'luiz@example.com',
          name: 'Luiz',
        },
      }),
    );

    jwtService.verify.mockReturnValue({
      sub: 'user-123',
      type: 'refresh',
    });
    jwtService.sign.mockReturnValue('new-access-token-jwt');

    const result = await sut.execute('valid-refresh-token');

    expect(jwtService.verify).toHaveBeenCalledWith('valid-refresh-token');
    expect(jwtService.sign).toHaveBeenCalledWith(
      {
        sub: 'user-123',
        email: 'luiz@example.com',
        name: 'Luiz',
        type: 'access',
        iss: 'saas-auth',
      },
      {
        expiresIn: '15m',
      },
    );
    expect(result).toEqual({ access_token: 'new-access-token-jwt' });
  });

  it('deve lançar AppError 401 se o refresh_token for inválido ou expirado', async () => {
    jwtService.verify.mockImplementation(() => {
      throw new Error('jwt expired');
    });

    await expect(sut.execute('expired-or-invalid-token')).rejects.toEqual(
      new AppError('Token inválido ou expirado', 401),
    );

    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('deve lançar AppError se o payload não tiver type === "refresh"', async () => {
    jwtService.verify.mockReturnValue({
      sub: 'user-123',
      type: 'access',
    });

    await expect(sut.execute('access-token-as-refresh')).rejects.toEqual(
      new AppError('Token inválido'),
    );

    expect(jwtService.sign).not.toHaveBeenCalled();
  });

  it('deve lançar AppError 401 se o usuário do token não existir no repositório', async () => {
    jwtService.verify.mockReturnValue({
      sub: 'non-existent-user',
      type: 'refresh',
    });

    await expect(sut.execute('valid-refresh-token')).rejects.toEqual(
      new AppError('Credenciais inválidas', 401),
    );

    expect(jwtService.sign).not.toHaveBeenCalled();
  });
});
