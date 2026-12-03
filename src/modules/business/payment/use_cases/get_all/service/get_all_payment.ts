import { Payment } from '@modules/business/payment/shared/models/payment';
import { IPaymentRepository } from '@modules/business/payment/shared/models/repositories/abstract_class/iPayment-repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PaymentGetAllService {
  constructor(private readonly payment_repository: IPaymentRepository) {}

  public async execute(): Promise<Payment[]> {
    return await this.payment_repository.find_all();
  }
}
