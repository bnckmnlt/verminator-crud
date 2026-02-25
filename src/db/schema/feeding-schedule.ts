import { relations } from "drizzle-orm";
import { boolean, integer, pgTable, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";

import compostSchedule from "./compost-schedule";
import foodWaste from "./food-waste";

export const feedingSchedule = pgTable("feeding_schedule", {
  id: serial("id").primaryKey(),
  scheduleId: integer("schedule_id").references(() => compostSchedule.id).notNull(),
  isCompleted: boolean("is_completed").default(false),
  createdAt: timestamp("created_at", { mode: "string", precision: 3, withTimezone: true })
    .defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "string", precision: 3, withTimezone: true })
    .$onUpdateFn(() => new Date().toISOString()),
});

export const feedingScheduleRelation = relations(feedingSchedule, ({ one, many }) => ({
  scheduleId: one(compostSchedule, {
    fields: [feedingSchedule.scheduleId],
    references: [compostSchedule.id],
  }),
  foodWastes: many(foodWaste),
}));

export const selectFeedingScheduleSchema = createSelectSchema(feedingSchedule);

export const insertFeedingScheduleSchema = createInsertSchema(feedingSchedule)
  .omit({
    id: true,
    isCompleted: true,
    createdAt: true,
    updatedAt: true,
  });

export const patchFeedingScheduleSchema = createUpdateSchema(feedingSchedule)
  .pick({
    isCompleted: true,
  });

export default feedingSchedule;
