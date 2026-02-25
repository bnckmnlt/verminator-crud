import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { insertWormActivitySchema, selectWormActivitySchema, wormActivitySchema } from "@/db/schema";
import { HttpStatusCodes, notFoundSchema } from "@/lib/constants";

const tags = ["Worm Activity"];

export const list = createRoute({
  tags,
  method: "get",
  path: "/worm-activity",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectWormActivitySchema),
      "The list of worm activity",
    ),
  },
});

export const selectOne = createRoute({
  tags,
  method: "get",
  path: "/worm-activity/{id}",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectWormActivitySchema,
      "The requested worm activity",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      createErrorSchema(insertWormActivitySchema),
      "Worm activity not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertWormActivitySchema),
      "The validation error(s)",
    ),
  },
});

export const create = createRoute({
  tags,
  path: "/worm-activity",
  method: "post",
  request: {
    body: {
      content: {
        "multipart/form-data": {
          schema: wormActivitySchema,
        },
      },
      description: "The worm activity to create",
    },
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectWormActivitySchema,
      "Created worm activity",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(wormActivitySchema),
      "The validation error(s)",
    ),
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorSchema(insertWormActivitySchema),
      "Internal server error",
    ),
  },
});

export const patch = createRoute({
  tags,
  method: "patch",
  path: "/worm-activity/{id}",
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(
      insertWormActivitySchema,
      "Worm activity to update",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectWormActivitySchema,
      "Updated worm activity",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Worm activity not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertWormActivitySchema),
      "The validation error(s)",
    ),
  },
});

export const remove = createRoute({
  tags,
  method: "delete",
  path: "/worm-activity/{id}",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Status record deleted",
    },
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Status record not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      "Invalid id error",
    ),
  },
});

export type ListRoute = typeof list;
export type SelectOneRoute = typeof selectOne;
export type CreateRoute = typeof create;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
