import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';

import { PrismaModule } from '@infra/database/prisma/prisma.module';
import { PaymentModule } from '@modules/business/payment/use_cases/payment.module';
import { AuthModule } from '@modules/auth/use_cases/auth.module';
import { TokenMiddleware } from './middleware/tokenMiddleware';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true,
    }),
    PrismaModule,
    PaymentModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TokenMiddleware)
      .exclude({
        path: 'auth/{*splat}',
        method: RequestMethod.ALL,
      })
      .forRoutes({
        path: '*splat',
        method: RequestMethod.ALL,
      });
  }
}
