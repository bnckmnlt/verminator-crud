import { eq, sql } from "drizzle-orm";

import type { AppRouteHandler } from "@/lib/types";

import { createDb } from "@/db";
import wormActivity from "@/db/schema/worm-activity";
import { HttpStatusCodes, HttpStatusPhrases, ZOD_ERROR_CODES, ZOD_ERROR_MESSAGES } from "@/lib/constants";
import { createAppClient } from "@/lib/create-client";

import type { CreateRoute, ListRoute, PatchRoute, RemoveRoute, SelectOneRoute } from "./worm-activity.routes";

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { db } = createDb(c.env);
  const wormActivities = await db.query.wormActivity.findMany();

  return c.json(wormActivities, HttpStatusCodes.OK);
};

export const selectOne: AppRouteHandler<SelectOneRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const wormActivity = await db.query.wormActivity.findFirst({
    where(field, operators) {
      return operators.eq(field.id, id);
    },
  });

  return c.json(wormActivity, HttpStatusCodes.OK);
};

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { supabase } = createAppClient(c.env);

  const {
    wormScheduleId,
    file,
    avgTemp,
    minTemp,
    maxTemp,
    thermalSpread,
    activityLevel,
    hotspot,
    zones,
  } = c.req.valid("form");

  let filePath: string | null = null;

  if (file instanceof File && file.size > 0) {
    const formData = new FormData();
    formData.append("file", file);

    const baseName = file.name.replace(/\.[^/.]+$/, "");
    formData.append("file_name", baseName);

    const { data, error } = await supabase.functions.invoke("file-upload", {
      body: formData,
    });

    if (error) {
      return c.json(
        {
          success: false,
          error: {
            issues: [
              {
                code: ZOD_ERROR_CODES.INVALID_UPDATES,
                path: [],
                message: error.message || HttpStatusPhrases.INTERNAL_SERVER_ERROR,
              },
            ],
            name: "SupabaseUploadError",
          },
        },
        HttpStatusCodes.INTERNAL_SERVER_ERROR,
      );
    }

    filePath = data?.data?.path || null;
  }

  await db.execute(sql`
    SELECT setval(
      pg_get_serial_sequence('worm_activity', 'id'),
      (SELECT MAX(id) FROM worm_activity)
    );
  `);

  const record = {
    wormScheduleId: Number(wormScheduleId),
    filePath,
    avgTemp: Number(avgTemp),
    minTemp: Number(minTemp),
    maxTemp: Number(maxTemp),
    thermalSpread: Number(thermalSpread),
    activityLevel,
    hotspot,
    zones,
  };

  const [inserted] = await db.insert(wormActivity).values(record).returning();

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

  const [singleData] = await db.update(wormActivity)
    .set(updates)
    .where(eq(wormActivity.id, id))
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
  const result = await db.delete(wormActivity)
    .where(eq(wormActivity.id, id));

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
