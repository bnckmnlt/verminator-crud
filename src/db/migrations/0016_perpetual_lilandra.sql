ALTER TYPE "public"."food_waste_status" ADD VALUE 'controlled';--> statement-breakpoint
ALTER TABLE "public"."food_waste" ALTER COLUMN "classname" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."food_waste_classname";--> statement-breakpoint
CREATE TYPE "public"."food_waste_classname" AS ENUM('fruit_waste', 'vegetable_waste', 'leaves_dry_material', 'paper_cardboard', 'eggshells_coffee_grounds', 'onion_garlic', 'grains_and_bread', 'spicy_material', 'citrus_peels', 'meat_dairy', 'foreign_material', 'medical_waste');--> statement-breakpoint
ALTER TABLE "public"."food_waste" ALTER COLUMN "classname" SET DATA TYPE "public"."food_waste_classname" USING "classname"::"public"."food_waste_classname";