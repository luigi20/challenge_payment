import { Body, Controller, Post, Headers, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { PaymentCreateDTO } from '../DTO/PaymentCreateDTO';
import { Payment_View_Model } from '@modules/business/payment/shared/view-model/payment-view-model';
import { PaymentCreateService } from '../service/create_payment.service';
import { JwtAuthGuard } from '@modules/auth/guards/jwt_auth_guard';

@ApiTags('Payments')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsCreateController {
  constructor(private readonly paymentCreateService: PaymentCreateService) {}

  @Post()
  @ApiOperation({ summary: 'Criar um pagamento' })
  @ApiCreatedResponse({
    description: 'Pagamento criado com sucesso.',
  })
  @ApiBadRequestResponse({
    description: 'Dados do pagamento inválidos.',
  })
  async create(
    @Body() data: PaymentCreateDTO,
    @Headers('idempotency-key') idempotencyKey: string,
  ) {
    const result = await this.paymentCreateService.execute({
      amount: data.amount,
      currency: data.currency,
      description: data.description,
      method: data.method,
      order_id: data.order_id,
      status: data.status,
      idempotency_key: idempotencyKey,
    });
    return Payment_View_Model.toHttp(result);
  }
}
