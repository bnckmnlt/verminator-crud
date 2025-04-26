import { pgTable, serial, timestamp } from "drizzle-orm/pg-core";

const wormRecord = pgTable("", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", {
    mode: "string",
    precision: 3,
    withTimezone: true,
  })
    .defaultNow()
    .notNull(),
});

export default wormRecord;
