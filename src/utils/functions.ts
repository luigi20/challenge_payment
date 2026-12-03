import { Payment } from '@modules/business/payment/shared/models/payment';
import { IPaymentRequest } from '@modules/business/payment/use_cases/create/service/create_payment.service';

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

export function MapStatus(gatewayStatus?: string): string {
  switch (gatewayStatus?.toUpperCase()) {
    case 'PAID':
    case 'APPROVED':
    case 'COMPLETED':
      return 'PAID';
    case 'FAILED':
    case 'DECLINED':
    case 'CANCELED':
    case 'CANCELLED':
      return 'FAILED';
    default:
      return 'PENDING';
  }
}
