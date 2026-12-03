import { Payment } from '@modules/business/payment/shared/models/payment';
import { IPaymentRepository } from '@modules/business/payment/shared/models/repositories/abstract_class/iPayment-repository';
import { Injectable } from '@nestjs/common';
import { AppError } from '@utils/app_error';

interface IPaymentRequest {
  id: string;
}

@Injectable()
export class PaymentGetOneService {
  constructor(private readonly payment_repository: IPaymentRepository) {}

  public async execute({ id }: IPaymentRequest): Promise<Payment> {
    const payment = await this.payment_repository.find_one(id);
    if (!payment) throw new AppError('Pagamento não encontrado', 404);
    return payment;
  }
}
