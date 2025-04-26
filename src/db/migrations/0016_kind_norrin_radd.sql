ALTER TABLE "sensor_readings" DROP CONSTRAINT "sensor_readings_sensor_schedule_id_compost_schedule_id_fk";
--> statement-breakpoint
ALTER TABLE "sensor_readings" ALTER COLUMN "sensor_schedule_id" DROP NOT NULL;--> statement-breakpoint
CREATE INDEX "sensor_schedule_id_idx" ON "sensor_readings" USING btree ("sensor_schedule_id");