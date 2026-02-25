import { eq } from "drizzle-orm";

import type { AppRouteHandler } from "@/lib/types";

import { createDb } from "@/db";
import { notification } from "@/db/schema";
import { HttpStatusCodes, HttpStatusPhrases, ZOD_ERROR_CODES, ZOD_ERROR_MESSAGES } from "@/lib/constants";

import type { ListRoute, PatchRoute, RemoveRoute, SelectOneRoute } from "./notification.routes";

export const list: AppRouteHandler<ListRoute> = async (c) => {
  const { db } = createDb(c.env);
  const notifications = await db.query.notification.findMany();

  return c.json(notifications, HttpStatusCodes.OK);
};

export const selectOne: AppRouteHandler<SelectOneRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const notification = await db.query.notification.findFirst({
    where(field, operators) {
      return operators.eq(field.id, id);
    },
  });

  if (!notification) {
    return c.json({
      message: HttpStatusPhrases.NOT_FOUND,
    }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(notification, HttpStatusCodes.OK);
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

  const [singleData] = await db.update(notification).set(updates).where(eq(notification.id, id)).returning();

  if (!singleData) {
    return c.json({
      message: HttpStatusPhrases.UNPROCESSABLE_ENTITY,
    }, HttpStatusCodes.NOT_FOUND);
  }

  return c.json(singleData, HttpStatusCodes.OK);
};

export const remove: AppRouteHandler<RemoveRoute> = async (c) => {
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");
  const result = await db.delete(notification)
    .where(eq(notification.id, id));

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
