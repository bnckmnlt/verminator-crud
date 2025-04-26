CREATE INDEX "food_waste_status_idx" ON "food_waste" USING btree ("material_status");--> statement-breakpoint
CREATE INDEX "food_waste_classname_idx" ON "food_waste" USING btree ("classname");