ALTER TABLE "notification" ALTER COLUMN "description" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "notification" ADD COLUMN "path" varchar(255);