import { Payment } from '../models/payment';

export class Payment_View_Model {
  static toHttp(payment: Payment) {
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
}
