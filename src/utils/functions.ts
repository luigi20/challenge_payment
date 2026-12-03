import { Payment } from '@modules/business/payment/shared/models/payment';
import { IPaymentRequest } from '@modules/business/payment/use_cases/create/service/create_payment';

export function Different_Payload(
  payment: Payment,
  request: IPaymentRequest,
): boolean {
  return (
    payment.order_id !== request.order_id ||
    payment.amount !== request.amount ||
    payment.currency !== request.currency ||
    payment.method !== request.method ||
    payment.description !== request.description
  );
}
