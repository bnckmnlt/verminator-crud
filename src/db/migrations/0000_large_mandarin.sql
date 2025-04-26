CREATE TYPE "public"."layer_type" AS ENUM('bedding', 'compost', 'fluid');--> statement-breakpoint
CREATE TYPE "public"."schedule_status" AS ENUM('initial', 'processing', 'ready', 'released');--> statement-breakpoint
CREATE TABLE "compost_schedule" (
	"id" serial PRIMARY KEY NOT NULL,
	"schedule_name" varchar(255) NOT NULL,
	"compost_produced" varchar(255),
	"juice_produced" varchar(255),
	"is_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone
);
--> statement-breakpoint
CREATE TABLE "sensor_readings" (
	"id" serial PRIMARY KEY NOT NULL,
	"sensor_schedule_id" integer NOT NULL,
	"layer" "layer_type" NOT NULL,
	"readings" jsonb NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "status_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"status_schedule_id" integer NOT NULL,
	"status" "schedule_status" DEFAULT 'initial' NOT NULL,
	"remarks" text,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone
);
--> statement-breakpoint
ALTER TABLE "sensor_readings" ADD CONSTRAINT "sensor_readings_sensor_schedule_id_compost_schedule_id_fk" FOREIGN KEY ("sensor_schedule_id") REFERENCES "public"."compost_schedule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "status_records" ADD CONSTRAINT "status_records_status_schedule_id_compost_schedule_id_fk" FOREIGN KEY ("status_schedule_id") REFERENCES "public"."compost_schedule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "schedule_name_idx" ON "compost_schedule" USING btree ("schedule_name");--> statement-breakpoint
CREATE INDEX "is_completed_idx" ON "compost_schedule" USING btree ("is_completed");--> statement-breakpoint
CREATE UNIQUE INDEX "sensor_schedule_id_idx" ON "sensor_readings" USING btree ("sensor_schedule_id");--> statement-breakpoint
CREATE INDEX "layer_idx" ON "sensor_readings" USING btree ("layer");--> statement-breakpoint
CREATE UNIQUE INDEX "status_schedule_id_idx" ON "status_records" USING btree ("status_schedule_id");--> statement-breakpoint
CREATE INDEX "status_idx" ON "status_records" USING btree ("status");