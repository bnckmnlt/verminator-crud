ALTER TABLE "public"."food_waste" ALTER COLUMN "classname" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."food_waste_classname";--> statement-breakpoint
CREATE TYPE "public"."food_waste_classname" AS ENUM('fruit', 'vegetable', 'grains', 'invalid_citrus', 'invalid_meat', 'invalid_foreign');--> statement-breakpoint
ALTER TABLE "public"."food_waste" ALTER COLUMN "classname" SET DATA TYPE "public"."food_waste_classname" USING "classname"::"public"."food_waste_classname";