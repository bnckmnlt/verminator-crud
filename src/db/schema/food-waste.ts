import { relations } from "drizzle-orm";
import {
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

import compostSchedule from "./compost-schedule";

export const foodWasteStatus = pgEnum("food_waste_status", ["valid", "invalid"]);

export const foodWasteClassname = pgEnum("food_waste_classname", [
  "invalid_citrus",
  "invalid_dairy",
  "invalid_foreign",
  "invalid_meat",
  "invalid_oily",
  "valid_foreign",
  "valid_fruit",
  "valid_grain",
  "valid_leaves",
  "valid_vegetable",
]);

const foodWaste = pgTable("food_waste", {
  id: serial("id").primaryKey(),
  foodWasteScheduleId: integer("food_waste_schedule_id").references(() => compostSchedule.id).notNull(),
  filePath: varchar("file_path", { length: 255 }).notNull().unique(),
  materialStatus: foodWasteStatus("material_status").notNull(),
  confidence: doublePrecision("confidence").notNull(),
  classname: foodWasteClassname("classname").notNull(),
  createdAt: timestamp("created_at", { mode: "string" }).notNull().defaultNow(),
}, table => [
  index("food_waste_schedule_idx").on(table.foodWasteScheduleId),
  index("food_waste_status_idx").on(table.materialStatus),
  index("food_waste_classname_idx").on(table.classname),
]);

export const foodWasteRelations = relations(foodWaste, ({ one }) => ({
  sensorSchedule: one(compostSchedule, {
    fields: [foodWaste.foodWasteScheduleId],
    references: [compostSchedule.id],
  }),
}));

export const selectFoodWasteSchema = createSelectSchema(foodWaste);

export const insertFoodWasteSchema = createInsertSchema(foodWaste)
  .required({
    foodWasteScheduleId: true,
    filePath: true,
    materialStatus: true,
    confidence: true,
    classname: true,
  })
  .omit({
    id: true,
    createdAt: true,
  });

export const patchFoodWasteSchema = insertFoodWasteSchema.partial();

export default foodWaste;
