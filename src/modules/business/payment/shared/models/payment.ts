import { randomUUID } from 'crypto';
import { Replace } from '@utils/helper';

export interface Payment_Props {
  order_id: string;
  payment_gateway_id: string;
  amount: number;
  currency: string;
  method: string;
  description: string;
  idempotency_key: string;
  status: string;
  created_at: Date;
  updated_at: Date;
}

export class Payment {
  private id: string;
  private props: Payment_Props;

  constructor(
    props: Replace<
      Payment_Props,
      {
        created_at?: Date;
        updated_at?: Date;
      }
    >,
    id?: string,
  ) {
    this.id = id ?? randomUUID();
    this.props = {
      ...props,
      created_at: props.created_at ?? new Date(),
      updated_at: props.updated_at ?? new Date(),
    };
  }

  public get _id() {
    return this.id;
  }

  public get amount(): number {
    return this.props.amount;
  }

  public set amount(amount: number) {
    this.props.amount = amount;
  }

  public get created_at(): Date {
    return this.props.created_at;
  }

  public set created_at(created_at: Date) {
    this.props.created_at = created_at;
  }

  public get updated_at(): Date {
    return this.props.updated_at;
  }

  public set updated_at(updated_at: Date) {
    this.props.updated_at = updated_at;
  }

  public get description(): string {
    return this.props.description;
  }

  public set description(description: string) {
    this.props.description = description;
  }

  public get payment_gateway_id(): string {
    return this.props.payment_gateway_id;
  }

  public set payment_gateway_id(payment_gateway_id: string) {
    this.props.payment_gateway_id = payment_gateway_id;
  }

  public get order_id(): string {
    return this.props.order_id;
  }

  public set order_id(order_id: string) {
    this.props.order_id = order_id;
  }

  public get currency(): string {
    return this.props.currency;
  }

  public set currency(currency: string) {
    this.props.currency = currency;
  }

  public get method(): string {
    return this.props.method;
  }

  public set method(method: string) {
    this.props.method = method;
  }

  public get idempotency_key(): string {
    return this.props.idempotency_key;
  }

  public set idempotency_key(idempotency_key: string) {
    this.props.idempotency_key = idempotency_key;
  }

  public get status(): string {
    return this.props.status;
  }

  public set status(status: string) {
    this.props.status = status;
  }
}
