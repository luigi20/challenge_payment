import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaymentGetAllService } from '../service/get_all_payment';
import { Payment_View_Model } from '@modules/business/payment/shared/view-model/payment-view-model';

@ApiTags('Payments')
@Controller('payments')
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
