import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module'; // ajusta o caminho conforme o projeto
import { randomUUID } from 'crypto';
import { PrismaService } from '../src/infra/database/prisma/prisma.service';
describe('API E2E (Auth & Payments)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken: string;
  let refreshToken: string;
  let createdPaymentId: string | number;

  const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const testUser = {
    name: 'Utilizador E2E',
    email: `e2e.${uniqueSuffix}@example.com`,
    password: 'StrongPassword123!',
  };

  const validPaymentPayload = {
    // Ajusta os campos de acordo com o PaymentCreateDTO
    amount: 2500,
    currency: 'BRL',
    description: 'Pagamento de teste E2E',
    order_id: randomUUID(),
    method: 'PIX',
    status: 'pending',
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      // Opcional: substitui serviços/gateways externos se necessário
      // .overrideProvider(PaymentGatewayService)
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
    prisma = app.get(PrismaService);

    await app.init();
    await prisma.getPrismaClient().payment.deleteMany();
    await prisma.getPrismaClient().refreshToken.deleteMany();
    await prisma.getPrismaClient().passwordResetToken.deleteMany();
    await prisma.getPrismaClient().user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  // =========================================================================
  // AUTH: SIGNUP, SIGNIN, REFRESH_TOKEN, LOGOUT
  // =========================================================================
  describe('Auth Routes', () => {
    it('POST /auth/signup - deve registrar um novo utilizador (201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/signup') // ajusta o path se for /signup ou outro prefixo
        .send(testUser)
        .expect(201);

      expect(response.body).toBeDefined();
    });

    it('POST /auth/signup - deve rejeitar payload inválido (400)', async () => {
      await request(app.getHttpServer())
        .post('/auth/signup')
        .send({})
        .expect(400);
    });

    it('POST /auth/signin - deve autenticar e devolver access_token e refresh_token (200/201)', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/signin') // ajusta o path se for /signin ou /login
        .send({
          email: testUser.email,
          password: testUser.password,
        });
      expect([200, 201]).toContain(response.status);
      expect(response.body).toHaveProperty('access_token');
      expect(response.body).toHaveProperty('refresh_token');

      accessToken = response.body.access_token;
      refreshToken = response.body.refresh_token;
    });

    it('POST /auth/signin - deve rejeitar credenciais inválidas (401)', async () => {
      await request(app.getHttpServer())
        .post('/auth/signin')
        .send({
          email: testUser.email,
          password: 'WrongPassword999!',
        })
        .expect(401);
    });

    it('POST /auth/refreshtoken - deve renovar o access_token com refresh_token válido', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/refreshtoken')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          refresh_token: refreshToken,
        });

      expect([200, 201]).toContain(response.status);
      expect(response.body).toHaveProperty('access_token');
      expect(typeof response.body.access_token).toBe('string');

      accessToken = response.body.access_token;
      if (response.body.refresh_token) {
        refreshToken = response.body.refresh_token;
      }
    });

    it('POST /auth/refreshtoken - deve rejeitar refresh_token inválido (401)', async () => {
      await request(app.getHttpServer())
        .post('/auth/refreshtoken')
        .send({
          refresh_token: 'invalid.refresh.token',
        })
        .expect(401);
    });
  });

  // =========================================================================
  // PAYMENTS: CREATE (COM IDEMPOTÊNCIA), GET_ALL, GET_ONE
  // =========================================================================
  describe('Payments Routes', () => {
    it('POST /payments - deve bloquear acesso sem token de autenticação', async () => {
      const response = await request(app.getHttpServer())
        .post('/payments')
        .send(validPaymentPayload);

      expect([401, 403, 500]).toContain(response.status);
    });

    it('POST /payments (create) - deve criar um pagamento autenticado', async () => {
      expect(accessToken).toBeTruthy();
      const idempotencyKey = randomUUID();
      const response = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('idempotency-key', idempotencyKey)
        .send(validPaymentPayload);
      expect([200, 201]).toContain(response.status);
      expect(response.body).toBeDefined();
      expect(response.body).toHaveProperty('id');

      createdPaymentId = response.body.id;
    });

    it('POST /payments (idempotência) - deve retornar a mesma resposta ao repetir a mesma chave e payload', async () => {
      const idempotencyKey = `idem-e2e-${uniqueSuffix}`;

      const firstResponse = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('idempotency-key', idempotencyKey) // ajusta o nome do header se necessário
        .send(validPaymentPayload);

      expect([200, 201]).toContain(firstResponse.status);
      expect(firstResponse.body).toHaveProperty('id');

      const secondResponse = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', idempotencyKey)
        .send(validPaymentPayload);

      expect(secondResponse.status).toBe(firstResponse.status);
      expect(secondResponse.body.id).toBe(firstResponse.body.id);
    });

    it('POST /payments (idempotência) - deve rejeitar mesma chave com payload diferente', async () => {
      const conflictKey = `idem-conflict-${uniqueSuffix}`;

      await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', conflictKey)
        .send(validPaymentPayload);

      const modifiedPayload = {
        ...validPaymentPayload,
        amount: (validPaymentPayload.amount ?? 2500) + 999,
      };

      const conflictResponse = await request(app.getHttpServer())
        .post('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .set('Idempotency-Key', conflictKey)
        .send(modifiedPayload);

      expect([400, 409, 422]).toContain(conflictResponse.status);
    });

    it('GET /payments (get_all) - deve listar os pagamentos (200)', async () => {
      const response = await request(app.getHttpServer())
        .get('/payments')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      if (createdPaymentId !== undefined) {
        expect(
          response.body.some(
            (item: { id: string | number }) => item.id === createdPaymentId,
          ),
        ).toBe(true);
      }
    });

    it('GET /payments/:id (get_one) - deve retornar um pagamento existente pelo ID (200)', async () => {
      const response = await request(app.getHttpServer())
        .get(`/payments/${createdPaymentId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body).toBeDefined();
      expect(response.body.id).toBe(createdPaymentId);
    });

    it('GET /payments/:id (get_one) - deve retornar 404 para ID inexistente', async () => {
      await request(app.getHttpServer())
        .get(`/payments/${randomUUID()}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });

  // =========================================================================
  // LOGOUT
  // =========================================================================
  describe('Logout Route', () => {
    it('POST /auth/logout - deve revogar/encerrar a sessão com refresh_token válido', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/logout') // ajusta o path se for /logout
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          refresh_token: refreshToken,
        });

      expect([200, 201, 204]).toContain(response.status);
    });
  });
});
