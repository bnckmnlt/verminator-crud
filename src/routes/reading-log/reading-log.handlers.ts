import { sql } from "drizzle-orm";

import type { AppRouteHandler } from "@/lib/types";

import { createDb } from "@/db";
import readingLog from "@/db/schema/reading-log";
import { HttpStatusCodes } from "@/lib/constants";

import type { CreateRoute, ListRoute } from "./reading-log.routes";

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { db } = createDb(c.env);
  const logs = await db.query.readingLog.findMany();

  return c.json(logs, HttpStatusCodes.OK);
};

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  const { db } = createDb(c.env);

  await db.execute(sql`
        SELECT setval(
          pg_get_serial_sequence('reading_log', 'id'),
          (SELECT MAX(id) FROM reading_log)
        );
      `);

  const log = c.req.valid("json");

  const [inserted] = await db.insert(readingLog).values(log).returning();

  return c.json(inserted, HttpStatusCodes.OK);
};
