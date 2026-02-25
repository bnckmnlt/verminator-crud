import { eq, sql } from "drizzle-orm";

import type { AppRouteHandler } from "@/lib/types";

import { createDb } from "@/db";
import { compostSchedule } from "@/db/schema";
import { HttpStatusCodes, HttpStatusPhrases, ZOD_ERROR_CODES, ZOD_ERROR_MESSAGES } from "@/lib/constants";

import type { CreateRoute, ListRoute, PatchRoute, RemoveRoute, SelectOneRoute } from "./schedule.routes";

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { db } = createDb(c.env);
  const schedules = await db.select().from(compostSchedule);

  return c.json(schedules);
};

export const selectOne: AppRouteHandler<SelectOneRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const schedule = await db.query.compostSchedule.findFirst({
    where(fields, operators) {
      return operators.eq(fields.id, id);
    },
  });

  if (!schedule) {
    return c.json({
      message: HttpStatusPhrases.NOT_FOUND,
    }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(schedule, HttpStatusCodes.OK);
};

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  const { db } = createDb(c.env);

  await db.execute(sql`
        SELECT setval(
          pg_get_serial_sequence('compost_schedule', 'id'),
          (SELECT MAX(id) FROM compost_schedule)
        );
      `);

  const schedule = c.req.valid("json");
  const [inserted] = await db.insert(compostSchedule).values(schedule).returning();

  return c.json(inserted, HttpStatusCodes.OK);
};

export const patch: AppRouteHandler<PatchRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const updates = c.req.valid("json");

  if (Object.keys(updates).length === 0) {
    return c.json({
      success: false,
      error: {
        issues: [{
          code: ZOD_ERROR_CODES.INVALID_UPDATES,
          path: [],
          message: ZOD_ERROR_MESSAGES.NO_UPDATES,
        }],
        name: "ZodError",
      },
    }, HttpStatusCodes.UNPROCESSABLE_ENTITY);
  }

  const [schedule] = await db.update(compostSchedule).set(updates).where(eq(compostSchedule.id, id)).returning();

  if (!schedule) {
    return c.json({
      message: HttpStatusPhrases.NOT_FOUND,
    }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(schedule, HttpStatusCodes.OK);
};

export const remove: AppRouteHandler<RemoveRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const result = await db.delete(compostSchedule)
    .where(eq(compostSchedule.id, id));

  if (result.length === 0) {
    return c.json(
      {
        message: HttpStatusPhrases.NOT_FOUND,
      },
      HttpStatusCodes.NOT_FOUND,
    );
  }

  return c.body(null, HttpStatusCodes.NO_CONTENT);
};
