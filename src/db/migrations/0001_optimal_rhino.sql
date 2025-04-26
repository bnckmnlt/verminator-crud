CREATE TYPE "public"."log_severity" AS ENUM('warning', 'info', 'error');--> statement-breakpoint
CREATE TABLE "reading_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_severity" "log_severity",
	"event_message" text,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
