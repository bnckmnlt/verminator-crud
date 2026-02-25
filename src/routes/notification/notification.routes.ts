import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { patchNotificationSchema, selectNotificationSchema } from "@/db/schema";
import { HttpStatusCodes, notFoundSchema } from "@/lib/constants";

const tags = ["Notification"];

export const list = createRoute({
  tags,
  path: "/notification",
  method: "get",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectNotificationSchema),
      "The list of notifications",
    ),
  },
});

export const selectOne = createRoute({
  tags,
  path: "/notification/{id}",
  method: "get",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectNotificationSchema,
      "The requested notification",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Notification not found",
    ),
  },
});

export const patch = createRoute({
  tags,
  path: "/notification/{id}",
  method: "patch",
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(
      patchNotificationSchema,
      "The notification data to update",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectNotificationSchema,
      "The notification record to be patched",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Notification record not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(patchNotificationSchema),
      "The validation error(s)",
    ),

  },
});

export const remove = createRoute({
  tags,
  path: "/notification/{id}",
  method: "delete",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Notification record deleted",
    },
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Notification record not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      "Invalid id error",
    ),
  },
});

export type ListRoute = typeof list;
export type SelectOneRoute = typeof selectOne;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
