ALTER TABLE "food_waste" DROP CONSTRAINT "food_waste_food_waste_schedule_id_compost_schedule_id_fk";
--> statement-breakpoint
DROP INDEX "food_waste_schedule_idx";--> statement-breakpoint
DROP INDEX "food_waste_status_idx";--> statement-breakpoint
DROP INDEX "food_waste_classname_idx";--> statement-breakpoint
ALTER TABLE "food_waste" ALTER COLUMN "food_waste_schedule_id" DROP NOT NULL;--> statement-breakpoint
CREATE INDEX "food_schedule_id_idx" ON "food_waste" USING btree ("food_waste_schedule_id");--> statement-breakpoint
CREATE INDEX "status_idx" ON "food_waste" USING btree ("material_status");--> statement-breakpoint
CREATE INDEX "classname_idx" ON "food_waste" USING btree ("classname");