import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { PaymentGetOneService } from '../service/get_one_payment';
import { Payment_View_Model } from '@modules/business/payment/shared/view-model/payment-view-model';
import { JwtAuthGuard } from '@modules/auth/guards/jwt_auth_guard';

@ApiTags('Payments')
@Controller('payments')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class PaymentsGetOneController {
  constructor(private readonly paymentGetOneService: PaymentGetOneService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Consultar um pagamento por ID' })
  @ApiParam({
    name: 'id',
    description: 'Identificador do pagamento.',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @ApiOkResponse({
    description: 'Pagamento encontrado.',
  })
  @ApiNotFoundResponse({
    description: 'Pagamento não encontrado.',
  })
  async getOne(@Param('id') id: string) {
    const result = await this.paymentGetOneService.execute({
      id: id,
    });
    return Payment_View_Model.toHttp(result);
  }
}
