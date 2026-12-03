import { Payment } from '@modules/business/payment/shared/models/payment';
import { IPaymentRepository } from '@modules/business/payment/shared/models/repositories/abstract_class/iPayment-repository';
import { IPaymentGateway } from '@modules/manager/abstract_class/IPaymentGateway';
import { Injectable } from '@nestjs/common';
import { AppError } from '@utils/app_error';

interface IPaymentRequest {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  method: string;
  description: string;
  status: string;
  idempotency_key: string;
}

@Injectable()
export class PaymentUpdateService {
  constructor(
    private readonly payment_repository: IPaymentRepository,
    private readonly payment_gateway: IPaymentGateway,
  ) {}

  public async execute({
    id,
    order_id,
    amount,
    currency,
    method,
    description,
    status,
    idempotency_key,
  }: IPaymentRequest): Promise<Payment> {
    const payment_exists = await this.payment_repository.find_one(id);
    if (!payment_exists) throw new AppError('Pagamento não encontrado', 404);
    const payment_with_key =
      await this.payment_repository.findByIdempotencyKey(idempotency_key);
    if (payment_with_key._id !== payment_exists._id) {
      throw new AppError(
        'Chave de idempotência já pertence a outro pagamento',
        409,
      );
    }
    const charge = await this.payment_gateway.updateCharge({
      order_id,
      amount,
      currency,
      method,
      description,
      idempotency_key,
      payment_gateway_id: payment_exists.payment_gateway_id,
    });
    const payment = new Payment(
      {
        order_id,
        amount,
        currency,
        method,
        description,
        status,
        idempotency_key,
        payment_gateway_id: charge.provider_payment_id,
      },
      id,
    );
    await this.payment_repository.update(payment);
    return payment;
  }
}
