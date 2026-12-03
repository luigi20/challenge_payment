import { Payment } from '@modules/business/payment/shared/models/payment';
import { IPaymentRepository } from '@modules/business/payment/shared/models/repositories/abstract_class/iPayment-repository';
import { Injectable } from '@nestjs/common';

interface IPaymentRequest {
  order_id: string;
  amount: number;
  currency: string;
  method: string;
  description: string;
  provider: string;
  provider_payment_id: string;
  idempotency_key: string;
}

@Injectable()
export class PaymentCreateService {
  constructor(private readonly payment_repository: IPaymentRepository) {}

  public async execute({
    order_id,
    amount,
    currency,
    method,
    description,
    provider,
    provider_payment_id,
    idempotency_key,
  }: IPaymentRequest): Promise<Payment> {
    const payment = new Payment({
      order_id,
      amount,
      currency,
      method,
      description,
      provider,
      provider_payment_id,
      idempotency_key,
    });
    await this.payment_repository.create(payment);
    return payment;
  }
}
