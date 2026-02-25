ALTER TABLE "worm_activity" ADD COLUMN "file_path" varchar(255);--> statement-breakpoint
ALTER TABLE "worm_activity" ADD CONSTRAINT "worm_activity_file_path_unique" UNIQUE("file_path");