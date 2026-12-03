import { InMemoryPaymentRepository } from '@modules/business/payment/shared/models/repositories/test/in-memory-payment-repository';
import { PaymentGetOneService } from '../service/get_one_payment';
import { Payment } from '@modules/business/payment/shared/models/payment';
import { AppError } from '@utils/app_error';

describe('PaymentGetOneService', () => {
  let paymentRepository: InMemoryPaymentRepository;
  let sut: PaymentGetOneService;

  beforeEach(() => {
    paymentRepository = new InMemoryPaymentRepository();
    sut = new PaymentGetOneService(paymentRepository);
  });

  it('should return the payment when found by id', async () => {
    const payment = new Payment(
      {
        order_id: 'order_123',
        amount: 14990,
        currency: 'BRL',
        method: 'PIX',
        description: 'Assinatura Plano Pro',
        provider: 'juntos_se_faz',
        provider_payment_id: 'prov_123',
        idempotency_key: 'idem_123',
      },
      'pay_001',
    );

    await paymentRepository.create(payment);

    const result = await sut.execute({ id: 'pay_001' });

    expect(result).toBeDefined();
    expect(result._id).toBe('pay_001');
    expect(result).toEqual(payment);
  });

  it('should throw AppError 404 when payment is not found', async () => {
    const findPromise = sut.execute({ id: 'non_existent_id' });

    await expect(findPromise).rejects.toBeInstanceOf(AppError);
    await expect(findPromise).rejects.toMatchObject({
      message: 'Pagamento não encontrado',
      statusCode: 404,
    });
  });
});
