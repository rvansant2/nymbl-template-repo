ALTER TABLE "order" ADD COLUMN "subtotal" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "tax_rate" numeric(5, 2);--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "tax_amount" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "discount_type" varchar(64);--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "discount_value" numeric(12, 2);--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "discount_amount" numeric(12, 2);