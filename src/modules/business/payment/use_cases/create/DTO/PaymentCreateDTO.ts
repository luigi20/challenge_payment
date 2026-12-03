import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  IsPositive,
  MaxLength,
  IsNotEmpty,
  IsIn,
} from 'class-validator';

export class PaymentCreateDTO {
  @ApiProperty({
    description: 'Identificador do pedido associado ao pagamento.',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsUUID()
  order_id: string;

  @ApiProperty({
    description: 'Valor do pagamento.',
    example: 149.9,
    minimum: 0,
    exclusiveMinimum: true,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;

  @ApiProperty({
    description: 'Código da moeda no padrão ISO 4217.',
    example: 'BRL',
    minLength: 3,
    maxLength: 3,
  })
  @IsIn(['BRL', 'USD', 'EUR'])
  currency: string;

  @ApiProperty({
    description: 'Método de pagamento.',
    example: 'CREDIT_CARD',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  method: string;

  @ApiPropertyOptional({
    description: 'Descrição do pagamento.',
    example: 'Pedido #12345',
    maxLength: 500,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({
    description: 'Status do pagamento.',
    example: 'PENDING',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  status?: string;

  @ApiProperty({
    description: 'Chave única para garantir a idempotência da requisição.',
    example: 'pedido-123-pagamento-1',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  idempotency_key: string;
}
