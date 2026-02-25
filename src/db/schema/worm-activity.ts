import { relations } from "drizzle-orm";
import { doublePrecision, index, integer, jsonb, pgEnum, pgTable, point, serial, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";
import { z } from "zod";

import compostSchedule from "./compost-schedule";

export const activityLevel = pgEnum("activity_level_enum", ["low", "moderate", "high"]);

const wormActivity = pgTable("worm_activity", {
  id: serial("id").primaryKey(),
  wormScheduleId: integer("worm_schedule_id"),
  filePath: varchar("file_path", { length: 255 })
    .unique(),
  avgTemp: doublePrecision("avg_temp").notNull(),
  minTemp: doublePrecision("min_temp").notNull(),
  maxTemp: doublePrecision("max_temp").notNull(),
  thermalSpread: doublePrecision("thermal_spread").notNull(),
  activityLevel: activityLevel("activity_level"),
  hotspot: point("hotspot", { mode: "xy" }),
  zones: jsonb("zones").notNull(),
  createdAt: timestamp("created_at", {
    mode: "string",
    precision: 3,
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
}, table => [
  index("worm_schedule_id_idx").on(table.wormScheduleId),
  index("activity_level_idx").on(table.activityLevel),
]);

export const wormActivityRelations = relations(wormActivity, ({ one }) => ({
  wormSchedule: one(compostSchedule, {
    fields: [wormActivity.wormScheduleId],
    references: [compostSchedule.id],
  }),
}));

export const selectWormActivitySchema = createSelectSchema(wormActivity);

export const insertWormActivitySchema = createInsertSchema(wormActivity)
  .required({
    wormScheduleId: true,
    avgTemp: true,
    minTemp: true,
    maxTemp: true,
    thermalSpread: true,
    activityLevel: true,
    hotspot: true,
    zones: true,
  })
  .omit({
    id: true,
    createdAt: true,
  });

export const patchWormActivitySchema = createUpdateSchema(wormActivity)
  .pick({
    filePath: true,
    avgTemp: true,
    minTemp: true,
    maxTemp: true,
    thermalSpread: true,
    activityLevel: true,
    hotspot: true,
    zones: true,
  });

export const wormActivitySchema = z.object({
  wormScheduleId: z.coerce.number().int().positive(),
  file: z
    .instanceof(File)
    .optional()
    .refine(f => !f || f.size > 0, { message: "Uploaded file must not be empty" }),
  avgTemp: z.coerce.number(),
  minTemp: z.coerce.number(),
  maxTemp: z.coerce.number(),
  thermalSpread: z.coerce.number(),
  activityLevel: z.enum(["low", "moderate", "high"]),
  hotspot: z.preprocess(
    val => (typeof val === "string" ? JSON.parse(val) : val),
    z.object({ x: z.number(), y: z.number() }),
  ),
  zones: z.preprocess(
    val => (typeof val === "string" ? JSON.parse(val) : val),
    z.any(),
  ),
});

export default wormActivity;
