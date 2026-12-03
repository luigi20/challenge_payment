import { InMemoryPaymentRepository } from '@modules/business/payment/shared/models/repositories/test/in-memory-payment-repository';
import { PaymentCreateService } from '../service/create_payment';

describe('PaymentCreateService', () => {
  let paymentRepository: InMemoryPaymentRepository;
  let paymentCreateService: PaymentCreateService;

  beforeEach(() => {
    paymentRepository = new InMemoryPaymentRepository();
    paymentCreateService = new PaymentCreateService(paymentRepository);
  });

  it('should create and persist a new payment', async () => {
    const requestData = {
      order_id: 'order_123',
      amount: 14990,
      currency: 'BRL',
      method: 'PIX',
      description: 'Assinatura Plano Pro',
      provider: 'juntos_se_faz',
      provider_payment_id: 'prov_999',
      idempotency_key: 'idem_key_001',
    };

    const payment = await paymentCreateService.execute(requestData);

    expect(payment).toBeDefined();
    expect(payment.order_id).toBe('order_123');
    expect(payment.amount).toBe(14990);
    expect(payment.currency).toBe('BRL');
    expect(payment.method).toBe('PIX');
    expect(payment.description).toBe('Assinatura Plano Pro');
    expect(payment.provider).toBe('juntos_se_faz');
    expect(payment.provider_payment_id).toBe('prov_999');
    expect(payment.idempotency_key).toBe('idem_key_001');

    expect(paymentRepository.list_payment).toHaveLength(1);
    expect(paymentRepository.list_payment[0]).toEqual(payment);
  });

  it('should persist multiple payments independently', async () => {
    await paymentCreateService.execute({
      order_id: 'order_1',
      amount: 5000,
      currency: 'BRL',
      method: 'PIX',
      description: 'Item 1',
      provider: 'pagsmile',
      provider_payment_id: 'prov_1',
      idempotency_key: 'idem_1',
    });

    await paymentCreateService.execute({
      order_id: 'order_2',
      amount: 10000,
      currency: 'BRL',
      method: 'PIX',
      description: 'Item 2',
      provider: 'pagsmile',
      provider_payment_id: 'prov_2',
      idempotency_key: 'idem_2',
    });
    expect(paymentRepository.list_payment).toHaveLength(2);
    expect(paymentRepository.list_payment[0].order_id).toBe('order_1');
    expect(paymentRepository.list_payment[1].order_id).toBe('order_2');
  });
});
