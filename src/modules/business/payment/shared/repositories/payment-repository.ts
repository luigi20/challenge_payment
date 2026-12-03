import { Injectable } from '@nestjs/common';
import { IPaymentRepository } from './abstract_class/iPayment-repository';
import { Payment } from '../models/payment';
import { PrismaService } from '@infra/database/prisma/prisma.service';
import { PaymentMapper } from '@infra/database/prisma/mappers/PaymentMapper';

@Injectable()
class PaymentRepository implements IPaymentRepository {
  constructor(private prisma: PrismaService) {}
  async create(data: Payment): Promise<void> {
    const raw = PaymentMapper.toPrisma(data);
    await this.prisma.getPrismaClient().payment.create({
      data: raw,
    });
  }

  async find_one(id: string): Promise<Payment | null> {
    const payment = await this.prisma.getPrismaClient().payment.findUnique({
      where: {
        id: id,
      },
    });
    if (!payment) return null;
    return PaymentMapper.toDomain(payment);
  }

  async find_all(): Promise<Payment[]> {
    const payments = await this.prisma.getPrismaClient().payment.findMany();
    return payments.map((payment) => PaymentMapper.toDomain(payment));
  }

  async findByIdempotencyKey(idempotency_key: string): Promise<Payment | null> {
    const payment = await this.prisma.getPrismaClient().payment.findUnique({
      where: {
        idempotency_key: idempotency_key,
      },
    });
    if (!payment) return null;
    return PaymentMapper.toDomain(payment);
  }
}

export { PaymentRepository };
