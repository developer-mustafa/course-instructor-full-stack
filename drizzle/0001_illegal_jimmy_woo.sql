ALTER TABLE "courses" ADD COLUMN "discount_amount" integer;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "offer_expires_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "courses" ADD COLUMN "whatsapp_url" text;