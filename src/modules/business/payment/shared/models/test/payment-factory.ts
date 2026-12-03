import { Payment, Payment_Props } from '../payment';

type FactoryParams = {
  id?: string;
  props?: Override;
};
type Override = Partial<Payment_Props>;
export function makePayment({ id, props }: FactoryParams = {}) {
  return new Payment(
    {
      order_id: 'order_123',
      amount: 100,
      currency: 'USD',
      method: 'credit_card',
      description: 'Payment for order 123',
      provider: 'stripe',
      provider_payment_id: 'pay_123',
      idempotency_key: 'idempotent_key_123',
      ...props,
    },
    id,
  );
}
