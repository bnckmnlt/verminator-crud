import { eq, sql } from "drizzle-orm";

import type { AppRouteHandler } from "@/lib/types";

import { createDb } from "@/db";
import { sensorReadings } from "@/db/schema";
import { HttpStatusCodes, HttpStatusPhrases } from "@/lib/constants";

import type { CreateRoute, ListByLayerRoute, ListRoute, RemoveRoute } from "./sensor.routes";

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { db } = createDb(c.env);
  const readings = await db.query.sensorReadings.findMany();

  return c.json(readings, HttpStatusCodes.OK);
};

export const listByLayer: AppRouteHandler<ListByLayerRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { layer } = c.req.valid("param");

  const readings = await db.query.sensorReadings.findMany({
    where(fields, operators) {
      return operators.eq(fields.layer, layer);
    },
  });

  return c.json(readings, HttpStatusCodes.OK);
};

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  const { db } = createDb(c.env);

  await db.execute(sql`
    SELECT setval(
      pg_get_serial_sequence('sensor_readings', 'id'),
      (SELECT MAX(id) FROM sensor_readings)
    );
  `);

  const readings = c.req.valid("json");

  const [inserted] = await db.insert(sensorReadings).values(readings).returning();

  return c.json(inserted, HttpStatusCodes.OK);
};

export const remove: AppRouteHandler<RemoveRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const result = await db.delete(sensorReadings)
    .where(eq(sensorReadings.id, id));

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
