import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module'; // ajusta o caminho conforme o teu projeto
import { randomUUID } from 'crypto';

describe('Payment Routes (E2E)', () => {
  let app: INestApplication;
  let createdId: string | number;

  const validPaymentPayload = {
    // Ajusta os campos de acordo com o teu PaymentCreateDTO
    amount: 1000,
    currency: 'BRL',
    description: 'Teste E2E de pagamento',
    method: 'PIX',
    order_id: randomUUID(), // ou qualquer outro ID de pedido válido
    payment_gateway_id: 'jsf_charge_e2e_001',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // Opcional: substitui serviços/gateways externos por mocks se necessário
      // .overrideProvider(ExternalPaymentGateway)
      // .useValue({ charge: jest.fn().mockResolvedValue({ status: 'APPROVED' }) })
      .compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /payments (create)', () => {
    const idempotency_key = 'idem-key-e2e-002';
    it('deve criar um pagamento com payload válido (201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/payments') // ajusta o path se for diferente
        .set('idempotency-Key', idempotency_key)
        .send(validPaymentPayload)
        .expect(201);

      expect(response.body).toBeDefined();
      expect(response.body).toHaveProperty('id');
      createdId = response.body.id;
    });

    it('deve rejeitar payload inválido (400)', async () => {
      await request(app.getHttpServer()).post('/payments').send({}).expect(400);
    });
  });

  describe('GET /payments (get_all)', () => {
    it('deve retornar a lista de pagamentos (200)', async () => {
      const response = await request(app.getHttpServer())
        .get('/payments')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      if (createdId !== undefined) {
        expect(
          response.body.some(
            (item: { id: string | number }) => item.id === createdId,
          ),
        ).toBe(true);
      }
    });
  });

  describe('GET /payments/:id (get_one)', () => {
    it('deve retornar um pagamento existente pelo ID (200)', async () => {
      const response = await request(app.getHttpServer())
        .get(`/payments/${createdId}`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(createdId);
    });

    it('deve retornar 404 para um ID inexistente', async () => {
      await request(app.getHttpServer())
        .get('/payments/non-existent-id-999999')
        .expect(404);
    });
  });

  describe('Idempotência em POST /payments', () => {
    const idempotency_key = 'idem-key-e2e-001';

    it('deve retornar a mesma resposta ao repetir a requisição com a mesma Idempotency-Key', async () => {
      const firstResponse = await request(app.getHttpServer())
        .post('/payments')
        .set('idempotency-Key', idempotency_key) // ajuste o nome do header se usar outro (ex: x-idempotency-key)
        .send(validPaymentPayload);

      expect([200, 201]).toContain(firstResponse.status);
      expect(firstResponse.body).toHaveProperty('id');

      const secondResponse = await request(app.getHttpServer())
        .post('/payments')
        .set('idempotency-Key', idempotency_key)
        .send(validPaymentPayload);

      expect(secondResponse.status).toBe(firstResponse.status);
      expect(secondResponse.body.id).toBe(firstResponse.body.id);

      // Opcional: confirme na listagem ou banco que apenas 1 registro foi criado com esse ID
      const listResponse = await request(app.getHttpServer())
        .get('/payments')
        .expect(200);

      const matchingPayments = listResponse.body.filter(
        (item: { id: string | number }) => item.id === firstResponse.body.id,
      );
      expect(matchingPayments).toHaveLength(1);
    });

    it('deve rejeitar reutilização da mesma Idempotency-Key com payload diferente', async () => {
      const conflict_key = 'idem-key-e2e-conflict-002';

      await request(app.getHttpServer())
        .post('/payments')
        .set('idempotency-Key', conflict_key)
        .send(validPaymentPayload);

      const modifiedPayload = {
        ...validPaymentPayload,
        amount: (validPaymentPayload.amount ?? 1000) + 500,
      };

      const response = await request(app.getHttpServer())
        .post('/payments')
        .set('idempotency-Key', conflict_key)
        .send(modifiedPayload);

      // Ajuste conforme a regra implementada no seu serviço/interceptor/middleware
      expect([400, 409, 422]).toContain(response.status);
    });
  });
});
