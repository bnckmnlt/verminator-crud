import { eq, sql } from "drizzle-orm";

import type { AppRouteHandler } from "@/lib/types";

import { createDb } from "@/db";
import { foodWaste } from "@/db/schema";
import { HttpStatusCodes, HttpStatusPhrases, ZOD_ERROR_CODES, ZOD_ERROR_MESSAGES } from "@/lib/constants";
import { createAppClient } from "@/lib/create-client";

import type { CreateRoute, ListByIdRoute, ListRoute, PatchRoute, RemoveRoute, SelectOneRoute } from "./food-waste.routes";

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { db } = createDb(c.env);
  const foodWasteList = await db.select().from(foodWaste);

  return c.json(foodWasteList, HttpStatusCodes.OK);
};

export const listById: AppRouteHandler<ListByIdRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const foodWasteList = await db.select().from(foodWaste).where(eq(foodWaste.foodWasteScheduleId, id));

  return c.json(foodWasteList, HttpStatusCodes.OK);
};

export const selectOne: AppRouteHandler<SelectOneRoute> = async (c) => {
  const { db } = createDb(c.env);

  const { id } = c.req.valid("param");
  const singleData = await db.query.foodWaste.findFirst({
    where(fields, operators) {
      return operators.eq(fields.id, id);
    },
  });

  if (!singleData) {
    return c.json({
      message: HttpStatusPhrases.NOT_FOUND,

    }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(singleData, HttpStatusCodes.OK);
};

export const create: AppRouteHandler<CreateRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { supabase } = createAppClient(c.env);
  const { foodWasteScheduleId, file, materialStatus, confidence, classname } = c.req.valid("form");

  const formData = new FormData();
  formData.append("file", file);

  const baseName = file.name.replace(/\.[^/.]+$/, "");
  formData.append("file_name", baseName);

  const { data, error } = await supabase.functions.invoke("storage-upload", {
    body: formData,
  });

  const { data: filePath } = data;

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

  await db.execute(sql`
    SELECT setval(
      pg_get_serial_sequence('food_waste', 'id'),
      (SELECT MAX(id) FROM food_waste)
    );
  `);

  const [inserted] = await db
    .insert(foodWaste)
    .values({
      foodWasteScheduleId: Number.parseInt(foodWasteScheduleId.toString()),
      filePath: filePath.path,
      materialStatus,
      confidence: Number.parseFloat(confidence.toString()),
      classname,
    })
    .returning();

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

  const [singleData] = await db.update(foodWaste)
    .set(updates)
    .where(eq(foodWaste.id, id))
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
  const result = await db.delete(foodWaste)
    .where(eq(foodWaste.id, id));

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
