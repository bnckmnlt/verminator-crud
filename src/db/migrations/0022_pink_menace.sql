ALTER TABLE "public"."status_records" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."schedule_status";--> statement-breakpoint
CREATE TYPE "public"."schedule_status" AS ENUM('initial', 'active', 'ready', 'released');--> statement-breakpoint
ALTER TABLE "public"."status_records" ALTER COLUMN "status" SET DATA TYPE "public"."schedule_status" USING "status"::"public"."schedule_status";