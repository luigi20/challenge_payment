import { InMemoryPaymentRepository } from '@modules/business/payment/shared/models/repositories/test/in-memory-payment-repository';
import { PaymentCreateService } from '../service/create_payment';
import { AppError } from '@utils/app_error';

describe('PaymentCreateService', () => {
  let paymentRepository: InMemoryPaymentRepository;
  let paymentCreateService: PaymentCreateService;
  const basePayload = {
    order_id: 'order_123',
    amount: 14990,
    currency: 'BRL',
    method: 'PIX',
    description: 'Assinatura Plano Pro',
    status: 'PENDING',
    idempotency_key: 'idem_key_001',
  };
  beforeEach(() => {
    paymentRepository = new InMemoryPaymentRepository();
    paymentCreateService = new PaymentCreateService(paymentRepository);
  });

  it('should create and persist a new payment', async () => {
    const payment = await paymentCreateService.execute(basePayload);

    expect(payment).toBeDefined();
    expect(payment.order_id).toBe('order_123');
    expect(payment.amount).toBe(14990);
    expect(payment.idempotency_key).toBe('idem_key_001');
    expect(paymentRepository.list_payment).toHaveLength(1);
    expect(paymentRepository.list_payment[0]).toEqual(payment);
  });

  it('should return existing payment when called again with same idempotency_key and same payload', async () => {
    const firstPayment = await paymentCreateService.execute(basePayload);
    const secondPayment = await paymentCreateService.execute({
      ...basePayload,
    });

    expect(secondPayment).toEqual(firstPayment);
    expect(paymentRepository.list_payment).toHaveLength(1);
  });

  it('should throw AppError 409 when reusing idempotency_key with different payload', async () => {
    await paymentCreateService.execute(basePayload);

    const duplicateWithDifferentAmount = paymentCreateService.execute({
      ...basePayload,
      amount: 29990,
    });

    await expect(duplicateWithDifferentAmount).rejects.toBeInstanceOf(AppError);
    await expect(duplicateWithDifferentAmount).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(paymentRepository.list_payment).toHaveLength(1);
  });
});
