import { Injectable } from '@nestjs/common';
import { AppError } from '@utils/app_error';
import {
  ICreateGatewayChargeInput,
  IGatewayChargeResponse,
  IPaymentGateway,
} from '../manager/abstract_class/IPaymentGateway';
import { MapStatus } from '@utils/functions';

@Injectable()
export class JuntosSeFazGateway implements IPaymentGateway {
  private readonly baseUrl = process.env.JUNTOS_SE_FAZ_API_URL_PAYMENT;
  private readonly apiKey = process.env.JUNTOS_SE_FAZ_API_TOKEN_PAYMENT;
  private readonly timeoutMs = Number(8000);

  public async createCharge({
    amount,
    currency,
    method,
    description,
    idempotency_key,
  }: ICreateGatewayChargeInput): Promise<IGatewayChargeResponse> {
    if (!this.baseUrl || !this.apiKey)
      throw new AppError('Configuração do gateway Juntos Se Faz ausente', 500);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
          ...(idempotency_key ? { 'Idempotency-Key': idempotency_key } : {}),
        },
        body: JSON.stringify({
          reference_id: idempotency_key,
          amount: amount,
          currency: currency,
          payment_method: method,
          description: description,
        }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new AppError(
          data?.message ?? 'Erro retornado pelo gateway Juntos Se Faz',
          response.status >= 400 && response.status < 500
            ? response.status
            : 502,
        );
      return {
        provider_payment_id: String(data?.id ?? data?.payment_id ?? ''),
        status: MapStatus(data?.status),
        raw_response: data,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        'Falha de comunicação com o gateway Juntos Se Faz',
        502,
      );
    } finally {
      clearTimeout(timer);
    }
  }

  async updateCharge({
    amount,
    currency,
    method,
    description,
    idempotency_key,
  }: ICreateGatewayChargeInput): Promise<IGatewayChargeResponse> {
    if (!this.baseUrl || !this.apiKey)
      throw new AppError('Configuração do gateway Juntos Se Faz ausente', 500);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(`${this.baseUrl}/payments`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
          ...(idempotency_key ? { 'Idempotency-Key': idempotency_key } : {}),
        },
        body: JSON.stringify({
          reference_id: idempotency_key,
          amount: amount,
          currency: currency,
          payment_method: method,
          description: description,
        }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new AppError(
          data?.message ?? 'Erro retornado pelo gateway Juntos Se Faz',
          response.status >= 400 && response.status < 500
            ? response.status
            : 502,
        );
      return {
        provider_payment_id: String(data?.id ?? data?.payment_id ?? ''),
        status: MapStatus(data?.status),
        raw_response: data,
      };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(
        'Falha de comunicação com o gateway Juntos Se Faz',
        502,
      );
    } finally {
      clearTimeout(timer);
    }
  }
}
