import { Payment } from '../../payment';

abstract class IPaymentRepository {
  abstract create(data: Payment): Promise<void>;
  abstract update(data: Payment): Promise<void>;
  abstract find_one(id: string): Promise<Payment | null>;
  abstract find_all(): Promise<Payment[]>;
  abstract findByIdempotencyKey(
    idempotency_key: string,
  ): Promise<Payment | null>;
}
export { IPaymentRepository };
