CREATE TYPE "public"."food_waste_classname" AS ENUM('invalid_citrus', 'invalid_dairy', 'invalid_foreign', 'invalid_meat', 'invalid_oily', 'valid_foreign', 'valid_fruit', 'valid_grain', 'valid_leaves', 'valid_vegetable');--> statement-breakpoint
CREATE TYPE "public"."food_waste_status" AS ENUM('valid', 'invalid');--> statement-breakpoint
CREATE TYPE "public"."layer_type" AS ENUM('bedding', 'compost', 'fluid');--> statement-breakpoint
CREATE TYPE "public"."log_severity" AS ENUM('warn', 'info', 'error', 'fatal');--> statement-breakpoint
CREATE TYPE "public"."schedule_status" AS ENUM('initial', 'active', 'ready', 'released');--> statement-breakpoint
CREATE TABLE "compost_schedule" (
	"id" serial PRIMARY KEY NOT NULL,
	"schedule_name" varchar(255) NOT NULL,
	"compost_produced" varchar(255),
	"juice_produced" varchar(255),
	"is_completed" boolean DEFAULT false NOT NULL,
	"date_released" timestamp(3) with time zone,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone
);
--> statement-breakpoint
CREATE TABLE "food_waste" (
	"id" serial PRIMARY KEY NOT NULL,
	"food_waste_schedule_id" integer NOT NULL,
	"file_path" varchar(255) NOT NULL,
	"material_status" "food_waste_status" NOT NULL,
	"confidence" double precision NOT NULL,
	"classname" "food_waste_classname" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "food_waste_file_path_unique" UNIQUE("file_path")
);
--> statement-breakpoint
CREATE TABLE "reading_log" (
	"id" serial PRIMARY KEY NOT NULL,
	"log_severity" "log_severity",
	"event_message" text NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sensor_readings" (
	"id" serial PRIMARY KEY NOT NULL,
	"sensor_schedule_id" integer,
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
	"is_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) with time zone
);
--> statement-breakpoint
CREATE TABLE "worm_activity" (
	"id" serial PRIMARY KEY NOT NULL,
	"worm_schedule_id" integer,
	"avg_temp" double precision NOT NULL,
	"min_temp" double precision NOT NULL,
	"max_temp" double precision NOT NULL,
	"thermal_spread" double precision NOT NULL,
	"activity_level" "activity_level_enum",
	"hotspot" "point",
	"zones" jsonb NOT NULL,
	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "food_waste" ADD CONSTRAINT "food_waste_food_waste_schedule_id_compost_schedule_id_fk" FOREIGN KEY ("food_waste_schedule_id") REFERENCES "public"."compost_schedule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "status_records" ADD CONSTRAINT "status_records_status_schedule_id_compost_schedule_id_fk" FOREIGN KEY ("status_schedule_id") REFERENCES "public"."compost_schedule"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "schedule_name_unique" ON "compost_schedule" USING btree ("schedule_name");--> statement-breakpoint
CREATE INDEX "is_completed_idx" ON "compost_schedule" USING btree ("is_completed");--> statement-breakpoint
CREATE INDEX "food_waste_schedule_idx" ON "food_waste" USING btree ("food_waste_schedule_id");--> statement-breakpoint
CREATE INDEX "food_waste_status_idx" ON "food_waste" USING btree ("material_status");--> statement-breakpoint
CREATE INDEX "food_waste_classname_idx" ON "food_waste" USING btree ("classname");--> statement-breakpoint
CREATE INDEX "sensor_schedule_id_idx" ON "sensor_readings" USING btree ("sensor_schedule_id");--> statement-breakpoint
CREATE INDEX "layer_idx" ON "sensor_readings" USING btree ("layer");--> statement-breakpoint
CREATE INDEX "created_at_idx" ON "sensor_readings" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "unique_status_per_schedule" ON "status_records" USING btree ("status_schedule_id","status");--> statement-breakpoint
CREATE INDEX "worm_schedule_id_idx" ON "worm_activity" USING btree ("worm_schedule_id");--> statement-breakpoint
CREATE INDEX "activity_level_idx" ON "worm_activity" USING btree ("activity_level");