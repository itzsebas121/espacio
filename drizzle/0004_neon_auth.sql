-- Espacio · Sebas Dev
-- Los usuarios pasan de Auth.js (tablas públicas) a Neon Auth (esquema neon_auth).
ALTER TABLE "api_token" DROP CONSTRAINT IF EXISTS "api_token_userId_user_id_fk";--> statement-breakpoint
ALTER TABLE "page" DROP CONSTRAINT IF EXISTS "page_userId_user_id_fk";--> statement-breakpoint
ALTER TABLE "task" DROP CONSTRAINT IF EXISTS "task_userId_user_id_fk";--> statement-breakpoint
DROP TABLE IF EXISTS "account" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "session" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "verificationToken" CASCADE;--> statement-breakpoint
DROP TABLE IF EXISTS "user" CASCADE;--> statement-breakpoint
ALTER TABLE "api_token" ALTER COLUMN "userId" SET DATA TYPE uuid USING "userId"::uuid;--> statement-breakpoint
ALTER TABLE "page" ALTER COLUMN "userId" SET DATA TYPE uuid USING "userId"::uuid;--> statement-breakpoint
ALTER TABLE "task" ALTER COLUMN "userId" SET DATA TYPE uuid USING "userId"::uuid;
