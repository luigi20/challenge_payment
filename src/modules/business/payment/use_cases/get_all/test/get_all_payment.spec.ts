import { InMemoryPaymentRepository } from '@modules/business/payment/shared/models/repositories/test/in-memory-payment-repository';
import { PaymentGetAllService } from '../service/get_all_payment';
import { Payment } from '@modules/business/payment/shared/models/payment';

describe('PaymentGetAllService', () => {
  let paymentRepository: InMemoryPaymentRepository;
  let sut: PaymentGetAllService;

  beforeEach(() => {
    paymentRepository = new InMemoryPaymentRepository();
    sut = new PaymentGetAllService(paymentRepository);
  });

  it('should return an empty array when there are no payments', async () => {
    const result = await sut.execute();

    expect(result).toEqual([]);
    expect(result).toHaveLength(0);
  });

  it('should return all registered payments', async () => {
    const payment1 = new Payment(
      {
        order_id: 'order_001',
        amount: 5000,
        currency: 'BRL',
        method: 'PIX',
        description: 'Primeiro pagamento',
        provider: 'juntos_se_faz',
        provider_payment_id: 'prov_001',
        idempotency_key: 'idem_001',
      },
      'pay_001',
    );

    const payment2 = new Payment(
      {
        order_id: 'order_002',
        amount: 12000,
        currency: 'BRL',
        method: 'PIX',
        description: 'Segundo pagamento',
        provider: 'pagsmile',
        provider_payment_id: 'prov_002',
        idempotency_key: 'idem_002',
      },
      'pay_002',
    );

    await paymentRepository.create(payment1);
    await paymentRepository.create(payment2);

    const result = await sut.execute();

    expect(result).toHaveLength(2);
    expect(result).toEqual([payment1, payment2]);
  });
});
