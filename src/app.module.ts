import { PrismaModule } from '@infra/database/prisma/prisma.module';
import { PaymentModule } from '@modules/business/payment/use_cases/payment.module';
import { MiddlewareConsumer, Module } from '@nestjs/common';
import { TokenMiddleware } from 'midlleware/tokenMiddleware';

@Module({
  imports: [PrismaModule, PaymentModule],
  controllers: [],
  providers: [],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TokenMiddleware).exclude('login', 'Auth');
  }
}
