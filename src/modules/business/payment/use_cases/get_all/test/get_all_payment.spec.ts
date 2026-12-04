import { InMemoryPaymentRepository } from '@modules/business/payment/shared/repositories/test/in-memory-payment-repository';
import { PaymentGetAllService } from '../service/get_all_payment';
import { makePayment } from '@modules/business/payment/shared/models/test/payment-factory';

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
    const payment1 = makePayment({
      id: 'pay_001',
      props: {
        order_id: 'order_001',
        description: 'Primeiro pagamento',
        status: 'pending',
        idempotency_key: 'idem_001',
        payment_gateway_id: 'jsf_charge_001',
      },
    });
    const payment2 = makePayment({
      id: 'pay_002',
      props: {
        order_id: 'order_002',
        description: 'Segundo pagamento',
        status: 'pending',
        idempotency_key: 'idem_002',
        payment_gateway_id: 'jsf_charge_002',
      },
    });
    await paymentRepository.create(payment1);
    await paymentRepository.create(payment2);
    const result = await sut.execute();
    expect(result).toHaveLength(2);
    expect(result).toEqual([payment1, payment2]);
  });
});
