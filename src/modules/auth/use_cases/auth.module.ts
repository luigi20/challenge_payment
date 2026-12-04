import { Module } from '@nestjs/common';
import { SignUpService } from './signup/service/signup.service';
import { JwtModule } from '@nestjs/jwt';
import { SignInController } from './signin/controller/signin.controller';
import { SignInService } from './signin/service/signin.service';
import { RefreshTokenController } from './refresh_token/controller/refresh-token.controller';
import { LogoutController } from './logout/controller/logout.controller';
import { LogoutService } from './logout/service/logout.service';
import { IPasswordResetTokensRepository } from '@modules/auth/password_reset_tokens/shared/repositories/abstract_class/ipassword-reset-tokens-repository';
import { PasswordResetTokensRepository } from '@modules/auth/password_reset_tokens/shared/repositories/password-reset-tokens-repository';
import { IRefreshTokensRepository } from '@modules/auth/refresh_token/shared/repositories/abstract_class/irefresh-tokens-repository';
import { RefreshTokensRepository } from '@modules/auth/refresh_token/shared/repositories/refresh-tokens-repository';
import { RefreshTokenService } from './refresh_token/service/refresh-token.service';
import { SignUpController } from './signup/controller/signup.controller';
import { UserRepository } from '../user/shared/repositories/user-repository';
import { IUserRepository } from '../user/shared/repositories/abstract_class/IUser-repository';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const privateKey = configService.get<string>('JWT_PRIVATE_KEY');
        const publicKey = configService.get<string>('JWT_PUBLIC_KEY');

        return {
          privateKey: privateKey ? privateKey.replace(/\\n/g, '\n') : undefined,
          publicKey: publicKey ? publicKey.replace(/\\n/g, '\n') : undefined,
          signOptions: {
            algorithm: 'RS256',
          },
        };
      },
    }),
  ],
  controllers: [
    SignUpController,
    SignInController,
    RefreshTokenController,
    LogoutController,
  ],
  providers: [
    {
      provide: IPasswordResetTokensRepository,
      useClass: PasswordResetTokensRepository,
    },
    {
      provide: IRefreshTokensRepository,
      useClass: RefreshTokensRepository,
    },

    SignUpService,
    SignInService,
    RefreshTokenService,
    LogoutService,

    {
      provide: IUserRepository,
      useClass: UserRepository,
    },
  ],
  exports: [JwtModule, AuthModule],
})
export class AuthModule {}
