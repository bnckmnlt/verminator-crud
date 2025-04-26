import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { insertCompostScheduleSchema, patchCompostScheduleSchema, selectCompostScheduleSchema } from "@/db/schema/compost-schedule";
import { HttpStatusCodes, notFoundSchema } from "@/lib/constants";

const tags = ["Compost Schedule"];

export const list = createRoute({
  tags,
  path: "/schedule",
  method: "get",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectCompostScheduleSchema),
      "List of schedules",
    ),
  },
});

export const selectOne = createRoute({
  tags,
  path: "/schedule/{id}",
  method: "get",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectCompostScheduleSchema,
      "The requested schedule",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Schedule not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertCompostScheduleSchema),
      "The validation error(s)",
    ),
  },
});

export const create = createRoute({
  tags,
  path: "/schedule",
  method: "post",
  request: {
    body: jsonContentRequired(
      insertCompostScheduleSchema,
      "The compost schedule to create",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectCompostScheduleSchema,
      "The created schedule",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertCompostScheduleSchema),
      "The validation error(s)",
    ),
  },
});

export const patch = createRoute({
  tags,
  path: "/schedule/{id}",
  method: "patch",
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(
      patchCompostScheduleSchema,
      "The schedule updates",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectCompostScheduleSchema,
      "The updated schedule",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Schedule not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertCompostScheduleSchema),
      "The validation error(s)",
    ),
  },
});

export const remove = createRoute({
  tags,
  path: "/schedule/{id}",
  method: "delete",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "Schedule deleted",
    },
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Schedule not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      "Invalid id error",
    ),
  },
});

export type ListRoute = typeof list;
export type CreateRoute = typeof create;
export type SelectOneRoute = typeof selectOne;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
