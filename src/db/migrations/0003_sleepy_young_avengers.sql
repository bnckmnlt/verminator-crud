DROP INDEX "unique_status_per_schedule";--> statement-breakpoint
ALTER TABLE "status_records" ADD COLUMN "status" "schedule_status" DEFAULT 'initial' NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "unique_status_per_schedule" ON "status_records" USING btree ("status_schedule_id","status");--> statement-breakpoint
ALTER TABLE "status_records" DROP COLUMN "schedule_status";