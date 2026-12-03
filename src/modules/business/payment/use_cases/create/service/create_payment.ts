import { Payment } from '@modules/business/payment/shared/models/payment';
import { IPaymentRepository } from '@modules/business/payment/shared/models/repositories/abstract_class/iPayment-repository';
import { IPaymentGateway } from '@modules/manager/abstract_class/IPaymentGateway';
import { Injectable } from '@nestjs/common';
import { AppError } from '@utils/app_error';
import { Different_Payload } from '@utils/functions';

export interface IPaymentRequest {
  order_id: string;
  amount: number;
  currency: string;
  method: string;
  description: string;
  status: string;
  idempotency_key: string;
}

@Injectable()
export class PaymentCreateService {
  constructor(
    private readonly payment_repository: IPaymentRepository,
    private readonly payment_gateway: IPaymentGateway,
  ) {}

  public async execute({
    order_id,
    amount,
    currency,
    method,
    description,
    idempotency_key,
    status,
  }: IPaymentRequest): Promise<Payment> {
    const payment_exists =
      await this.payment_repository.findByIdempotencyKey(idempotency_key);
    if (payment_exists) {
      if (
        Different_Payload(payment_exists, {
          order_id,
          amount,
          currency,
          method,
          description,
          idempotency_key,
          status,
        })
      )
        throw new AppError(
          'Chave de idempotência já utilizada com dados diferentes',
          409,
        );
      return payment_exists;
    }
    const charge = await this.payment_gateway.createCharge({
      order_id,
      amount,
      currency,
      method,
      description,
      idempotency_key,
    });
    const payment = new Payment({
      order_id,
      amount,
      currency,
      method,
      description,
      status,
      idempotency_key,
      payment_gateway_id: charge.provider_payment_id,
    });
    await this.payment_repository.create(payment);
    return payment;
  }
}
