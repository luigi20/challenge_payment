import { Payment } from '../payment';

describe('Create Payment', () => {
  it('should be able to create a payment', () => {
    const payment = new Payment({
      order_id: 'order_123',
      amount: 100,
      currency: 'USD',
      method: 'credit_card',
      description: 'Payment for order 123',
      provider: 'stripe',
      provider_payment_id: 'pay_123',
      idempotency_key: 'idempotent_key_123',
    });
    expect(payment).toBeTruthy();
  });
});
