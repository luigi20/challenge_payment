export abstract class IPaymentGateway {
  abstract createCharge(
    input: ICreateGatewayChargeInput,
  ): Promise<IGatewayChargeResponse>;

  abstract updateCharge(
    input: IUpdateGatewayChargeInput,
  ): Promise<IGatewayChargeResponse>;
}

export interface ICreateGatewayChargeInput {
  order_id: string;
  amount: number;
  currency: string;
  method: string;
  description?: string;
  idempotency_key?: string;
}

export interface IUpdateGatewayChargeInput {
  order_id: string;
  amount: number;
  currency: string;
  method: string;
  payment_gateway_id: string;
  description?: string;
  idempotency_key?: string;
}

export interface IGatewayChargeResponse {
  provider_payment_id: string;
  status: string;
  raw_response?: unknown;
}
