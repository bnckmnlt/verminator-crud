ALTER TABLE "public"."reading_log" ALTER COLUMN "event_severity" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."log_severity";--> statement-breakpoint
CREATE TYPE "public"."log_severity" AS ENUM('warn', 'info', 'error', 'fatal');--> statement-breakpoint
ALTER TABLE "public"."reading_log" ALTER COLUMN "event_severity" SET DATA TYPE "public"."log_severity" USING "event_severity"::"public"."log_severity";