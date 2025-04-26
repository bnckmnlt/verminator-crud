CREATE SCHEMA "vermi";
--> statement-breakpoint
CREATE TYPE "vermi"."food_waste_classname" AS ENUM('invalid_citrus', 'invalid_dairy', 'invalid_foreign', 'invalid_meat', 'invalid_oily', 'valid_foreign', 'valid_fruit', 'valid_grain', 'valid_leaves', 'valid_vegetable');--> statement-breakpoint
CREATE TYPE "vermi"."food_waste_status" AS ENUM('valid', 'invalid');--> statement-breakpoint
CREATE TYPE "vermi"."layer_type" AS ENUM('bedding', 'compost', 'fluid');--> statement-breakpoint
CREATE TYPE "vermi"."log_severity" AS ENUM('warning', 'info', 'error');--> statement-breakpoint
CREATE TYPE "vermi"."schedule_status" AS ENUM('initial', 'processing', 'ready', 'released');--> statement-breakpoint
CREATE TABLE "vermi"."compost_schedule" (
	"id" serial PRIMARY KEY NOT NULL,
	"schedule_name" varchar(255) NOT NULL,
	"compost_produced" varchar(255),
	"juice_produced" varchar(255),
	"is_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone
);
--> statement-breakpoint
CREATE TABLE "vermi"."food_waste" (
	"id" serial PRIMARY KEY NOT NULL,
	"food_waste_schedule_id" integer NOT NULL,
	"file_path" varchar(255) NOT NULL,
	"material_status" "vermi"."food_waste_status" NOT NULL,
	"confidence" double precision NOT NULL,
	"classname" "vermi"."food_waste_classname" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "food_waste_file_path_unique" UNIQUE("file_path")
);
--> statement-breakpoint
CREATE TABLE "vermi"."reading_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"event_severity" "vermi"."log_severity",
	"event_message" text,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vermi"."sensor_readings" (
	"id" serial PRIMARY KEY NOT NULL,
	"sensor_schedule_id" integer NOT NULL,
	"layer" "vermi"."layer_type" NOT NULL,
	"readings" jsonb NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vermi"."status_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"status_schedule_id" integer NOT NULL,
	"status" "vermi"."schedule_status" DEFAULT 'initial' NOT NULL,
	"remarks" text,
	"is_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone
);
--> statement-breakpoint
DROP TABLE "compost_schedule" CASCADE;--> statement-breakpoint
DROP TABLE "food_waste" CASCADE;--> statement-breakpoint
DROP TABLE "reading_log" CASCADE;--> statement-breakpoint
DROP TABLE "sensor_readings" CASCADE;--> statement-breakpoint
DROP TABLE "status_records" CASCADE;--> statement-breakpoint
ALTER TABLE "vermi"."food_waste" ADD CONSTRAINT "food_waste_food_waste_schedule_id_compost_schedule_id_fk" FOREIGN KEY ("food_waste_schedule_id") REFERENCES "vermi"."compost_schedule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vermi"."sensor_readings" ADD CONSTRAINT "sensor_readings_sensor_schedule_id_compost_schedule_id_fk" FOREIGN KEY ("sensor_schedule_id") REFERENCES "vermi"."compost_schedule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vermi"."status_records" ADD CONSTRAINT "status_records_status_schedule_id_compost_schedule_id_fk" FOREIGN KEY ("status_schedule_id") REFERENCES "vermi"."compost_schedule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "schedule_name_unique" ON "vermi"."compost_schedule" USING btree ("schedule_name");--> statement-breakpoint
CREATE INDEX "is_completed_idx" ON "vermi"."compost_schedule" USING btree ("is_completed");--> statement-breakpoint
CREATE INDEX "food_waste_schedule_idx" ON "vermi"."food_waste" USING btree ("food_waste_schedule_id");--> statement-breakpoint
CREATE INDEX "food_waste_status_idx" ON "vermi"."food_waste" USING btree ("material_status");--> statement-breakpoint
CREATE INDEX "food_waste_classname_idx" ON "vermi"."food_waste" USING btree ("classname");--> statement-breakpoint
CREATE UNIQUE INDEX "sensor_schedule_id_idx" ON "vermi"."sensor_readings" USING btree ("sensor_schedule_id");--> statement-breakpoint
CREATE INDEX "layer_idx" ON "vermi"."sensor_readings" USING btree ("layer");--> statement-breakpoint
CREATE INDEX "created_at_idx" ON "vermi"."sensor_readings" USING btree ("layer");--> statement-breakpoint
CREATE UNIQUE INDEX "unique_status_per_schedule" ON "vermi"."status_records" USING btree ("status_schedule_id","status");--> statement-breakpoint
DROP TYPE "public"."food_waste_classname";--> statement-breakpoint
DROP TYPE "public"."food_waste_status";--> statement-breakpoint
DROP TYPE "public"."layer_type";--> statement-breakpoint
DROP TYPE "public"."log_severity";--> statement-breakpoint
DROP TYPE "public"."schedule_status";