import { PrismaModule } from '@infra/database/prisma/prisma.module';
import { PaymentModule } from '@modules/business/payment/use_cases/payment.module';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TokenMiddleware } from './middleware/tokenMiddleware';
@Module({
  imports: [PrismaModule, PaymentModule],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TokenMiddleware).exclude('login', 'auth').forRoutes('*');
  }
}
