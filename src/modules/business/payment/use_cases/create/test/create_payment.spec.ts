import { PaymentCreateService } from '../service/create_payment.service';
import { AppError } from '@utils/app_error';
import { IPaymentGateway } from '@modules/manager/abstract_class/IPaymentGateway';
import { InMemoryPaymentRepository } from '@modules/business/payment/shared/repositories/test/in-memory-payment-repository';

describe('PaymentCreateService', () => {
  let paymentRepository: InMemoryPaymentRepository;
  let paymentGateway: jest.Mocked<IPaymentGateway>;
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
    paymentGateway = {
      createCharge: jest.fn().mockResolvedValue({
        provider_payment_id: 'jsf_charge_001',
        status: 'PENDING',
      }),
      updateCharge: jest.fn(),
    };
    paymentCreateService = new PaymentCreateService(
      paymentRepository,
      paymentGateway,
    );
  });

  it('should create, integrate with gateway and persist a new payment', async () => {
    const payment = await paymentCreateService.execute(basePayload);

    expect(payment).toBeDefined();
    expect(payment.order_id).toBe('order_123');
    expect(payment.amount).toBe(14990);
    expect(payment.idempotency_key).toBe('idem_key_001');
    expect(payment.payment_gateway_id).toBe('jsf_charge_001');
    expect(paymentGateway.createCharge).toHaveBeenCalledTimes(1);
    expect(paymentRepository.list_payment).toHaveLength(1);
    expect(paymentRepository.list_payment[0]).toEqual(payment);
  });

  it('should return existing payment without calling gateway again when idempotency_key and payload match', async () => {
    const firstPayment = await paymentCreateService.execute(basePayload);
    const secondPayment = await paymentCreateService.execute({
      ...basePayload,
    });

    expect(secondPayment).toEqual(firstPayment);
    expect(paymentGateway.createCharge).toHaveBeenCalledTimes(1);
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
    expect(paymentGateway.createCharge).toHaveBeenCalledTimes(1);
    expect(paymentRepository.list_payment).toHaveLength(1);
  });

  it('should throw AppError 502 and not persist payment when gateway fails', async () => {
    paymentGateway.createCharge.mockRejectedValueOnce(
      new AppError('Falha de comunicação com o gateway Juntos Se Faz', 502),
    );

    const failedPromise = paymentCreateService.execute(basePayload);

    await expect(failedPromise).rejects.toBeInstanceOf(AppError);
    await expect(failedPromise).rejects.toMatchObject({
      statusCode: 502,
    });
    expect(paymentRepository.list_payment).toHaveLength(0);
  });
});
