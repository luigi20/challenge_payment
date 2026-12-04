import { Module } from '@nestjs/common';
import { PaymentsGetOneController } from './get_one/controller/get_one_payment.controller';
import { PaymentsGetAllController } from './get_all/controller/get_all_payment.controller';
import { PaymentsCreateController } from './create/controller/create_payment.controller';
import { IPaymentRepository } from '../shared/repositories/abstract_class/iPayment-repository';
import { PaymentRepository } from '../shared/repositories/payment-repository';
import { IPaymentGateway } from '@modules/manager/abstract_class/IPaymentGateway';
import { JuntosSeFazGateway } from '@modules/manager/JuntosSeFazPaymentGateway';
import { PaymentCreateService } from './create/service/create_payment.service';
import { PaymentGetAllService } from './get_all/service/get_all_payment';
import { PaymentGetOneService } from './get_one/service/get_one_payment';
import { JwtService } from '@nestjs/jwt';

@Module({
  controllers: [
    PaymentsCreateController,
    PaymentsGetAllController,
    PaymentsGetOneController,
  ],
  providers: [
    PaymentCreateService,
    PaymentGetOneService,
    PaymentGetAllService,
    JwtService,
    {
      provide: IPaymentRepository,
      useClass: PaymentRepository,
    },
    {
      provide: IPaymentGateway,
      useClass: JuntosSeFazGateway,
    },
  ],
})
export class PaymentModule {}
