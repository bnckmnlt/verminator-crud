import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { insertStatusRecordSchema, patchStatusRecordSchema, selectStatusRecordSchema } from "@/db/schema";
import { HttpStatusCodes, notFoundSchema } from "@/lib/constants";

const tags = ["Status Records"];

export const list = createRoute({
  tags,
  path: "/status",
  method: "get",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectStatusRecordSchema),
      "The list of status records",
    ),
  },
});

export const selectOne = createRoute({
  tags,
  path: "/status/{id}",
  method: "get",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectStatusRecordSchema,
      "The requested status record",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Status record not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertStatusRecordSchema),
      "The validation error(s)",
    ),
  },
});

export const selectByStatusScheduleId = createRoute({
  tags,
  path: "/status/sensor-schedule/{id}",
  method: "get",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectStatusRecordSchema),
      "The requested status record",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Status record not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertStatusRecordSchema),
      "The validation error(s)",
    ),
  },
});

export const create = createRoute({
  tags,
  path: "/status",
  method: "post",
  request: {
    body: jsonContentRequired(
      insertStatusRecordSchema,
      "The status record being created",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectStatusRecordSchema,
      "The status record created",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertStatusRecordSchema),
      "The validation error(s)",
    ),
  },
});

export const patch = createRoute({
  tags,
  path: "/status/{id}",
  method: "patch",
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(
      patchStatusRecordSchema,
      "The status record to update",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectStatusRecordSchema,
      "The status record patched",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Status record not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertStatusRecordSchema),
      "The validation error(s)",
    ),

  },
});

export const remove = createRoute({
  tags,
  path: "/status/{id}",
  method: "delete",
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
export type selectByStatusScheduleIdRoute = typeof selectByStatusScheduleId;
export type CreateRoute = typeof create;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
