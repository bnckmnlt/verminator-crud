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
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";

import compostSchedule from "./compost-schedule";

export const foodWasteStatus = pgEnum("food_waste_status", ["valid", "invalid", "controlled"]);

export const foodWasteClassname = pgEnum("food_waste_classname", [
  "fruit_waste",
  "vegetable_waste",
  "leaves_dry_material",
  "paper_cardboard",
  "eggshells_coffee_grounds",
  "onion_garlic",
  "grains_and_bread",
  "spicy_material",
  "citrus_peels",
  "meat_dairy",
  "foreign_material",
  "medical_waste",
]);

const foodWaste = pgTable("food_waste", {
  id: serial("id").primaryKey(),
  foodWasteScheduleId: integer("food_waste_schedule_id").references(() => compostSchedule.id).notNull(),
  filePath: varchar("file_path", { length: 255 }).notNull().unique(),
  materialStatus: foodWasteStatus("material_status").notNull(),
  confidence: doublePrecision("confidence").notNull(),
  classname: foodWasteClassname("classname").notNull(),
  createdAt: timestamp("created_at", { mode: "string", precision: 3, withTimezone: true }).notNull().defaultNow(),
}, table => [
  index("food_schedule_id_idx").on(table.foodWasteScheduleId),
  index("status_idx").on(table.materialStatus),
  index("classname_idx").on(table.classname),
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
    materialStatus: true,
    confidence: true,
    classname: true,
  })
  .omit({
    id: true,
    createdAt: true,
  });

export const patchFoodWasteSchema = createUpdateSchema(foodWaste)
  .pick({
    filePath: true,
    materialStatus: true,
    confidence: true,
    classname: true,
  });

export default foodWaste;
