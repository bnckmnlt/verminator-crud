CREATE TYPE "public"."food_waste_classname" AS ENUM('invalid_citrus', 'invalid_dairy', 'invalid_foreign', 'invalid_meat', 'invalid_oily', 'valid_foreign', 'valid_fruit', 'valid_grain', 'valid_leaves', 'valid_vegetable');--> statement-breakpoint
CREATE TYPE "public"."food_waste_status" AS ENUM('valid', 'invalid');--> statement-breakpoint
CREATE TABLE "food_waste" (
	"id" serial PRIMARY KEY NOT NULL,
	"file_path" varchar(255) NOT NULL,
	"material_status" "food_waste_status" NOT NULL,
	"confidence" double precision NOT NULL,
	"classname" "food_waste_classname" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "food_waste_file_path_unique" UNIQUE("file_path")
);
