import { eq, sql } from "drizzle-orm";

import type { AppRouteHandler } from "@/lib/types";

import { createDb } from "@/db";
import statusRecord from "@/db/schema/status-records";
import { HttpStatusCodes, HttpStatusPhrases, ZOD_ERROR_CODES, ZOD_ERROR_MESSAGES } from "@/lib/constants";

import type { CreateRoute, ListRoute, PatchRoute, RemoveRoute, selectByStatusScheduleIdRoute, SelectOneRoute } from "./status.routes";

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { db } = createDb(c.env);
  const statusRecords = await db.query.statusRecord.findMany();

  return c.json(statusRecords);
};

export const selectOne: AppRouteHandler<SelectOneRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const statusRecord = await db.query.statusRecord.findFirst({
    where(field, operators) {
      return operators.eq(field.statusScheduleId, id);
    },
  });

  if (!statusRecord) {
    return c.json({
      message: HttpStatusPhrases.NOT_FOUND,
    }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(statusRecord, HttpStatusCodes.OK);
};

export const selectByStatusScheduleId: AppRouteHandler<selectByStatusScheduleIdRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const statusRecords = await db.query.statusRecord.findMany({
    where(field, operators) {
      return operators.eq(field.statusScheduleId, id);
    },
  });

  if (!statusRecord) {
    return c.json({
      message: HttpStatusPhrases.NOT_FOUND,
    }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(statusRecords, HttpStatusCodes.OK);
};

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  const { db } = createDb(c.env);

  await db.execute(sql`
        SELECT setval(
          pg_get_serial_sequence('status_records', 'id'),
          (SELECT MAX(id) FROM status_records)
        );
      `);

  const record = c.req.valid("json");
  const [inserted] = await db.insert(statusRecord).values(record).returning();

  return c.json(inserted, HttpStatusCodes.OK);
};

export const patch: AppRouteHandler<PatchRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const updates = c.req.valid("json");

  if (Object.keys(updates).length === 0) {
    return c.json(
      {
        success: false,
        error: {
          issues: [
            {
              code: ZOD_ERROR_CODES.INVALID_UPDATES,
              path: [],
              message: ZOD_ERROR_MESSAGES.NO_UPDATES,
            },
          ],
          name: "ZodError",
        },
      },
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
    );
  }

  const [singleData] = await db.update(statusRecord)
    .set(updates)
    .where(eq(statusRecord.id, id))
    .returning();

  if (!singleData) {
    return c.json(
      {
        message: HttpStatusPhrases.NOT_FOUND,
      },
      HttpStatusCodes.NOT_FOUND,
    );
  }

  return c.json(singleData, HttpStatusCodes.OK);
};

export const remove: AppRouteHandler<RemoveRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const result = await db.delete(statusRecord)
    .where(eq(statusRecord.id, id));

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
