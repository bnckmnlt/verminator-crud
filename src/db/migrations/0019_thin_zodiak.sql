DROP INDEX "created_at_idx";--> statement-breakpoint
CREATE INDEX "created_at_idx" ON "sensor_readings" USING btree ("created_at");