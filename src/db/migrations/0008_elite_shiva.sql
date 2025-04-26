DROP INDEX "schedule_name_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "schedule_name_unique" ON "compost_schedule" USING btree ("schedule_name");