# Challenge Payment API

API desenvolvida para um sistema de pedidos e processamento de pagamentos, construída com **Node.js 24**, **NestJS**, **Prisma ORM** e **PostgreSQL**, seguindo princípios de **TDD**, **DDD** e **SOLID**, com suporte para execução em ambiente **Serverless** e orquestração local via **Docker Compose**.

> **Deploy / Hospedagem:** Este projeto não possui instância hospedada publicamente; a execução é destinada ao ambiente local via Docker.

---

## Sumário

- [Descrição e Objetivo](#descrição-e-objetivo)
- [Tecnologias e Arquitetura](#tecnologias-e-arquitetura)
- [Variáveis de Ambiente (`.env.example`)](#variáveis-de-ambiente-envexample)
- [Instalação e Execução Local](#instalação-e-execução-local)
- [Documentação Interativa (Swagger UI)](#documentação-interativa-swagger-ui)
- [Integração e Fluxo de Pagamentos](#integração-e-fluxo-de-pagamentos)
- [Testes (Unitários e E2E)](#testes-unitários-e-e2e)
- [Uso de Inteligência Artificial](#uso-de-inteligência-artificial)
- [Boas Práticas de Repositório e Git](#boas-práticas-de-repositório-e-git)

---

## Descrição e Objetivo

O **Challenge Payment API** tem como objetivo gerenciar pedidos e processar pagamentos de forma confiável, desacoplada e testável. A solução organiza as regras de negócio de pedidos e cobranças em camadas bem definidas, facilitando a manutenção, a evolução do domínio e a adaptação a provedores externos de pagamento.

---

## Tecnologias e Arquitetura

### Principais Tecnologias

- **Runtime:** Node.js 24
- **Framework:** NestJS
- **ORM:** Prisma
- **Banco de Dados:** PostgreSQL
- **Gateway / API de Pagamento:** Juntos Se Faz
- **Infraestrutura / Containers:** Docker & Docker Compose
- **Execução:** Configurado para rodar em ambiente Serverless (além da execução local em container)
- **Qualidade e Testes:** Testes unitários e testes E2E (end-to-end)

### Arquitetura e Princípios Adotados

- **DDD (Domain-Driven Design):** Separação clara entre entidades, regras de domínio de pedidos/pagamentos, casos de uso e infraestrutura.
- **SOLID:** Classes e módulos com responsabilidade única, baixo acoplamento e inversão de dependências (especialmente na integração com gateways externos e repositórios).
- **TDD (Test-Driven Development):** Desenvolvimento orientado a testes para garantir previsibilidade das regras de negócio e regressões controladas.
- **Serverless:** Estrutura preparada para funções/execução serverless sem dependência de estado em memória.

---

## Variáveis de Ambiente (`.env.example`)

Crie um arquivo `.env` na raiz do projeto a partir do modelo abaixo (nunca versione segredos ou chaves reais no repositório):

```env
DATABASE_URL=
FRONTEND_LOCAL=
JUNTOS_SE_FAZ_API_TOKEN_PAYMENT=
JUNTOS_SE_FAZ_API_URL_PAYMENT=
NODE_ENV=
JWT_PRIVATE_KEY=
JWT_PUBLIC_KEY=
```

### Descrição das Variáveis

- `DATABASE_URL`: variável de ambiente contendo a string de conexão com o banco de dados PostgreSQL. Configure o valor no arquivo `.env`.
- `FRONTEND_LOCAL`: URL do frontend local autorizado/configurado para integração ou redirecionamentos (ex.: `http://localhost:3000`).
- `JUNTOS_SE_FAZ_API_TOKEN_PAYMENT`: Token de autenticação da API de pagamento **Juntos Se Faz**.
- `JUNTOS_SE_FAZ_API_URL_PAYMENT`: URL base da API de pagamento **Juntos Se Faz**.
- `NODE_ENV`: Ambiente de execução da aplicação (ex.: `development`, `test`, `production`).
- `JWT_PRIVATE_KEY`: Chave privada utilizada para assinatura de tokens JWT.
- `JWT_PUBLIC_KEY`: Chave pública utilizada para validação de tokens JWT.

---

## Instalação e Execução Local

1. **Clone o repositório:**

   ```bash
   git clone <url-do-repositorio>
   cd challenge-payment-api
   ```

2. **Configure as variáveis de ambiente:**
   Copie o exemplo para `.env` e preencha os valores necessários conforme o ambiente local:

   ```bash
   cp .env.example .env
   ```

3. **Suba a aplicação e o banco de dados com Docker Compose:**
   ```bash
   docker compose up -d --build
   ```
   _(Caso o Prisma não execute as migrations automaticamente na inicialização do container, rode-as conforme o script configurado no projeto, por exemplo via `npx prisma migrate deploy` dentro do serviço da API)._

---

## Documentação Interativa (Swagger UI)

Com a aplicação em execução localmente, acesse o Swagger UI em:

- **Swagger UI:** `http://localhost:3333/docs`

Por meio dele, é possível inspecionar os endpoints disponíveis, visualizar schemas de requisição/resposta, autenticar (quando aplicável) e disparar chamadas de teste diretamente pelo navegador.

---

## Integração e Fluxo de Pagamentos

A API integra-se com o provedor **Juntos Se Faz** (`JUNTOS_SE_FAZ_API_URL_PAYMENT` e `JUNTOS_SE_FAZ_API_TOKEN_PAYMENT`) para processar cobranças associadas aos pedidos do sistema.

### Fluxo Geral

1. **Criação / Seleção do Pedido:** O cliente ou serviço consumidor cria/consulta um pedido no sistema de pedidos (persistido no PostgreSQL via Prisma).
2. **Iniciação do Pagamento:** A aplicação valida o pedido e aciona o caso de uso de pagamento, enviando os dados necessários à API da **Juntos Se Faz**.
3. **Resposta e Atualização de Estado:** Com base no retorno do provedor de pagamento, o status do pedido e do pagamento é atualizado de forma consistente no banco de dados.
4. **Consulta / Acompanhamento:** O estado atualizado pode ser consultado via endpoints da API (documentados no Swagger).

---

## Testes (Unitários e E2E)

O projeto conta com suítes de **testes unitários** e **testes E2E**, apoiadas por práticas de **TDD**.

- **Testes unitários:** Validam entidades, regras de domínio, casos de uso e políticas isoladamente.
- **Testes E2E:** Validam o fluxo HTTP da aplicação, integração com camadas/módulos e persistência/contratos.

Execute os comandos de teste definidos no `package.json` do projeto (por exemplo, via `npm test` para unitários e `npm run test:e2e` para E2E, garantindo um ambiente de teste configurado com `NODE_ENV=test` e banco adequado).

---

## Uso de Inteligência Artificial

O uso de inteligência artificial foi empregado como ferramenta de apoio durante o desenvolvimento deste projeto, sem substituir a responsabilidade técnica ou o entendimento da arquitetura.

- **Ferramentas utilizadas e etapas:** Assistentes de IA utilizados como apoio nas etapas de exploração/estruturação inicial, discussão de modelagem/testes e refinamento de documentação.
- **Funcionalidades ou trechos com auxílio de IA:** Apoio na elaboração de rascunhos de casos de teste, sugestões de refatoração alinhadas a SOLID/DDD e formatação de documentação (como este `README.md`).
- **Revisão, validação e testes:** Todo código gerado ou sugerido foi revisado manualmente, ajustado às regras do domínio e validado por meio da execução de testes unitários, testes E2E e verificação do comportamento local com Docker.

---

## Boas Práticas de Repositório e Git

- Commits incrementais, pequenos e coerentes ao longo da evolução do projeto (evitando entrega em um único commit).
- Uso de mensagens claras seguindo **Conventional Commits** (ex.: `feat: ...`, `fix: ...`, `test: ...`, `docs: ...`).
- `.gitignore` configurado para ignorar dependências, artefatos de build e arquivos sensíveis (como `.env`, chaves e credenciais).
