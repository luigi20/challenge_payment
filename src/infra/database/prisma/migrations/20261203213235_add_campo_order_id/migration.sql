/*
  Warnings:

  - Added the required column `order_id` to the `payment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `payment_gateway_id` to the `payment` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "payment" ADD COLUMN     "order_id" UUID NOT NULL,
ADD COLUMN     "payment_gateway_id" VARCHAR(255) NOT NULL;
