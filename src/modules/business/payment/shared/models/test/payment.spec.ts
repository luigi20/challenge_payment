import { Payment } from '../payment';

describe('Create Payment', () => {
  it('should be able to create a payment', () => {
    const payment = new Payment({
      order_id: 'order_123',
      amount: 100,
      currency: 'USD',
      method: 'credit_card',
      description: 'Payment for order 123',
      idempotency_key: 'idempotent_key_123',
      status: 'pending',
      payment_gateway_id: 'gateway_123',
    });
    expect(payment).toBeTruthy();
  });
});
