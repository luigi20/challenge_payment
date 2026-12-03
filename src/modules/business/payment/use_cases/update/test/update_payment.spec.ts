import { InMemoryPaymentRepository } from '@modules/business/payment/shared/models/repositories/test/in-memory-payment-repository';
import { PaymentUpdateService } from '../service/update_payment';
import { Payment } from '@modules/business/payment/shared/models/payment';
import { AppError } from '@utils/app_error';
import { IPaymentGateway } from '@modules/manager/abstract_class/IPaymentGateway';

describe('PaymentUpdateService', () => {
  let paymentRepository: InMemoryPaymentRepository;
  let paymentGateway: jest.Mocked<IPaymentGateway>;
  let paymentUpdateService: PaymentUpdateService;

  beforeEach(() => {
    paymentRepository = new InMemoryPaymentRepository();
    paymentGateway = {
      createCharge: jest.fn(),
      updateCharge: jest.fn().mockResolvedValue({
        provider_payment_id: 'jsf_charge_001',
        status: 'CANCELED',
      }),
    };
    paymentUpdateService = new PaymentUpdateService(
      paymentRepository,
      paymentGateway,
    );
  });

  it('should update an existing payment and preserve provider_payment_id', async () => {
    const existing = new Payment(
      {
        order_id: 'order_123',
        amount: 10000,
        currency: 'BRL',
        method: 'PIX',
        description: 'Pagamento inicial',
        status: 'PENDING',
        idempotency_key: 'idem_001',
        payment_gateway_id: 'jsf_charge_001',
      },
      'pay_001',
    );
    await paymentRepository.create(existing);

    const updated = await paymentUpdateService.execute({
      id: 'pay_001',
      order_id: 'order_123',
      amount: 15000,
      currency: 'BRL',
      method: 'PIX',
      description: 'Pagamento atualizado',
      status: 'PAID',
      idempotency_key: 'idem_001',
    });

    expect(updated._id).toBe('pay_001');
    expect(updated.amount).toBe(15000);
    expect(updated.status).toBe('PAID');
    expect(updated.description).toBe('Pagamento atualizado');
    expect(updated.payment_gateway_id).toBe('jsf_charge_001');
    expect(paymentRepository.list_payment).toHaveLength(1);
    expect(paymentRepository.list_payment[0].status).toBe('PAID');
  });

  it('should throw AppError 404 when payment does not exist', async () => {
    const updatePromise = paymentUpdateService.execute({
      id: 'non_existent_id',
      order_id: 'order_999',
      amount: 5000,
      currency: 'BRL',
      method: 'PIX',
      description: 'Inexistente',
      status: 'PENDING',
      idempotency_key: 'idem_999',
    });

    await expect(updatePromise).rejects.toBeInstanceOf(AppError);
    await expect(updatePromise).rejects.toMatchObject({
      message: 'Pagamento não encontrado',
      statusCode: 404,
    });
  });

  it('should throw AppError 409 when idempotency_key belongs to another payment', async () => {
    const paymentA = new Payment(
      {
        order_id: 'order_a',
        amount: 10000,
        currency: 'BRL',
        method: 'PIX',
        description: 'Pagamento A',
        status: 'PENDING',
        idempotency_key: 'shared_key',
        payment_gateway_id: 'jsf_charge_a',
      },
      'pay_a',
    );

    const paymentB = new Payment(
      {
        order_id: 'order_b',
        amount: 20000,
        currency: 'BRL',
        method: 'PIX',
        description: 'Pagamento B',
        status: 'PENDING',
        idempotency_key: 'other_key',
        payment_gateway_id: 'jsf_charge_b',
      },
      'pay_b',
    );

    await paymentRepository.create(paymentA);
    await paymentRepository.create(paymentB);

    const conflictPromise = paymentUpdateService.execute({
      id: 'pay_b',
      order_id: 'order_b',
      amount: 20000,
      currency: 'BRL',
      method: 'PIX',
      description: 'Tentando usar chave de pay_a',
      status: 'PENDING',
      idempotency_key: 'shared_key',
    });

    await expect(conflictPromise).rejects.toBeInstanceOf(AppError);
    await expect(conflictPromise).rejects.toMatchObject({
      statusCode: 409,
    });
  });
});
