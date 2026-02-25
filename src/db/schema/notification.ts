import { relations } from "drizzle-orm";
import { boolean, index, integer, pgEnum, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema, createUpdateSchema } from "drizzle-zod";

import compostSchedule from "./compost-schedule";

export const notificationTypeEnum = pgEnum("notification_type", ["completion", "added", "feeding", "error", "activity"]);

const notification = pgTable("notification", {
  id: serial("id").primaryKey(),
  scheduleId: integer("schedule_id").references(() => compostSchedule.id).notNull(),
  notificationType: notificationTypeEnum("notification_type")
    .notNull(),
  subject: varchar("subject", {
    length: 255,
  })
    .notNull(),
  description: text("description")
    .notNull(),
  path: varchar("path", {
    length: 255,
  }),
  read: boolean("read").default(false),
  removed: boolean("removed").default(false),
  createdAt: timestamp("created_at", {
    mode: "string",
    precision: 3,
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", {
    mode: "string",
    precision: 3,
    withTimezone: true,
  })
    .$onUpdateFn(() => new Date().toISOString())
    .defaultNow(),
}, table => [
  index("schedule_id_idx").on(table.scheduleId),
]);

export const notificationRelations = relations(notification, ({ one }) => ({
  scheduleId: one(compostSchedule, {
    fields: [notification.scheduleId],
    references: [compostSchedule.id],
  }),
}));

export const selectNotificationSchema = createSelectSchema(notification);

export const insertNotificationSchema = createInsertSchema(notification)
  .required({
    notificationType: true,
    subject: true,
    description: true,
  })
  .omit({
    id: true,
    read: true,
    removed: true,
    createdAt: true,
    updatedAt: true,
  });

export const patchNotificationSchema = createUpdateSchema(notification)
  .pick({
    notificationType: true,
    subject: true,
    description: true,
    read: true,
    removed: true,
  });

export default notification;
