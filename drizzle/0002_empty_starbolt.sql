ALTER TABLE "user" ALTER COLUMN "password_hash" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "password_reset_token" varchar(255);--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "password_reset_expires_at" timestamp;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "email_verified" varchar(10) DEFAULT 'false';