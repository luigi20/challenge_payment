import { Payment } from '@modules/business/payment/shared/models/payment';
import { Payment as PrismaPayment } from '@infra/database/prisma/generated/prisma/client';

export class PaymentMapper {
  static toPrisma(payment: Payment) {
    return {
      id: payment._id,
      order_id: payment.order_id,
      payment_gateway_id: payment.payment_gateway_id,
      amount: payment.amount,
      currency: payment.currency,
      description: payment.description,
      method: payment.method,
      status: payment.status,
      idempotency_key: payment.idempotency_key,
      created_at: payment.created_at,
      updated_at: payment.updated_at,
    };
  }

  static toDomain(raw: PrismaPayment): Payment {
    return new Payment(
      {
        order_id: raw.order_id,
        payment_gateway_id: raw.payment_gateway_id,
        amount: raw.amount,
        status: raw.status,
        currency: raw.currency,
        description: raw.description,
        idempotency_key: raw.idempotency_key,
        method: raw.method,
        created_at: raw.created_at,
        updated_at: raw.updated_at,
      },
      raw.id,
    );
  }
}
