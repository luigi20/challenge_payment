import { InMemoryPaymentRepository } from '@modules/business/payment/shared/models/repositories/test/in-memory-payment-repository';
import { PaymentUpdateService } from '../service/update_payment';
import { Payment } from '@modules/business/payment/shared/models/payment';
import { AppError } from '@utils/app_error';

describe('PaymentUpdateService', () => {
  let paymentRepository: InMemoryPaymentRepository;
  let sut: PaymentUpdateService;

  beforeEach(() => {
    paymentRepository = new InMemoryPaymentRepository();
  });

  it('should update an existing payment', async () => {
    const existingPayment = new Payment(
      {
        order_id: 'order_123',
        amount: 10000,
        currency: 'BRL',
        method: 'PIX',
        description: 'Pedido inicial',
        provider: 'juntos_se_faz',
        provider_payment_id: 'prov_123',
        idempotency_key: 'idem_123',
      },
      'pay_001',
    );

    await paymentRepository.create(existingPayment);
    const updatePaymentService = new PaymentUpdateService(paymentRepository);
    const updatedPayment = await updatePaymentService.execute({
      id: 'pay_001',
      order_id: 'order_123',
      amount: 15000,
      currency: 'BRL',
      method: 'PIX',
      description: 'Pedido atualizado',
      provider: 'juntos_se_faz',
      provider_payment_id: 'prov_123_upd',
      idempotency_key: 'idem_123',
    });

    expect(updatedPayment._id).toBe('pay_001');
    expect(updatedPayment.amount).toBe(15000);
    expect(updatedPayment.description).toBe('Pedido atualizado');
    expect(updatedPayment.provider_payment_id).toBe('prov_123_upd');

    expect(paymentRepository.list_payment).toHaveLength(1);
    expect(paymentRepository.list_payment[0].amount).toBe(15000);
    expect(paymentRepository.list_payment[0].description).toBe(
      'Pedido atualizado',
    );
  });

  it('should throw AppError 404 when payment does not exist', async () => {
    const updatePaymentService = new PaymentUpdateService(paymentRepository);
    const updatePromise = updatePaymentService.execute({
      id: 'non_existent_id',
      order_id: 'order_999',
      amount: 5000,
      currency: 'BRL',
      method: 'PIX',
      description: 'Pagamento inexistente',
      provider: 'pagsmile',
      provider_payment_id: 'prov_999',
      idempotency_key: 'idem_999',
    });

    await expect(updatePromise).rejects.toBeInstanceOf(AppError);
    await expect(updatePromise).rejects.toMatchObject({
      message: 'Pagamento não encontrado',
      statusCode: 404,
    });
    expect(paymentRepository.list_payment).toHaveLength(0);
  });
});
