import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { PaymentGetAllService } from '../service/get_all_payment';
import { Payment_View_Model } from '@modules/business/payment/shared/view-model/payment-view-model';
import { JwtAuthGuard } from '@modules/auth/guards/jwt_auth_guard';

@ApiTags('Payments')
@Controller('payments')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class PaymentsGetAllController {
  constructor(private readonly paymentGetAllService: PaymentGetAllService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos os pagamentos' })
  @ApiOkResponse({
    description: 'Lista de pagamentos retornada com sucesso.',
    isArray: true,
  })
  async getAll() {
    const result = await this.paymentGetAllService.execute();
    return result.map((item) => Payment_View_Model.toHttp(item));
  }
}
