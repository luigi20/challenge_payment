# Etapa de build
FROM node:24-bookworm

WORKDIR /app
COPY prisma ./prisma
COPY package*.json ./

RUN yarn
RUN npx prisma generate
COPY . .

EXPOSE 3333

CMD npx prisma migrate dev

