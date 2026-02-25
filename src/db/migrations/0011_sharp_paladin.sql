CREATE TYPE "public"."notification_type" AS ENUM('completion', 'added', 'feeding', 'error', 'activity');--> statement-breakpoint
CREATE TABLE "notification" (
	"id" serial PRIMARY KEY NOT NULL,
	"notification_type" "notification_type" NOT NULL,
	"description" text,
	"read" boolean DEFAULT false,
	"removed" boolean DEFAULT false,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone DEFAULT now()
);
