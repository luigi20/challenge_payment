import { Payment } from '../../payment';
import { IPaymentRepository } from '../abstract_class/iPayment-repository';

export class InMemoryPaymentRepository implements IPaymentRepository {
  async findByIdempotencyKey(idempotency_key: string): Promise<Payment | null> {
    const payment = this.list_payment.find(
      (item) => item.idempotency_key === idempotency_key,
    );
    if (!payment) return null;
    return payment;
  }
  async find_all(): Promise<Payment[]> {
    return this.list_payment;
  }

  async find_one(id: string): Promise<Payment | null> {
    const payment = this.list_payment.find((item) => item._id === id);
    if (!payment) return null;
    return payment;
  }
  async update(data: Payment): Promise<void> {
    const index = this.list_payment.findIndex((item) => item._id === data._id);
    if (index >= 0) {
      this.list_payment[index] = data;
    }
  }
  public list_payment: Payment[] = [];

  async create(data: Payment): Promise<void> {
    this.list_payment.push(data);
  }
}
