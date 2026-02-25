ALTER TABLE "food_waste" ALTER COLUMN "created_at" SET DATA TYPE timestamp(3) with time zone;--> statement-breakpoint
ALTER TABLE "notification" ADD COLUMN "schedule_id" integer;