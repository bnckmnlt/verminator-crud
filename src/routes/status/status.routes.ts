import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { insertStatusRecordSchema, patchStatusRecordSchema, selectStatusRecordSchema } from "@/db/schema";
import { HttpStatusCodes, notFoundSchema } from "@/lib/constants";

const tags = ["Status Records"];

export const list = createRoute({
  tags,
  method: "get",
  path: "/status",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectStatusRecordSchema),
      "The list of status records",
    ),
  },
});

export const selectOne = createRoute({
  tags,
  method: "get",
  path: "/status/{id}",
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
      createErrorSchema(IdParamsSchema),
      "The validation error(s)",
    ),
  },
});

export const selectByStatusScheduleId = createRoute({
  tags,
  method: "get",
  path: "/status/sensor-schedule/{id}",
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
  method: "post",
  path: "/status",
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
  method: "patch",
  path: "/status/{id}",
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
      createErrorSchema(patchStatusRecordSchema),
      "The validation error(s)",
    ),

  },
});

export const remove = createRoute({
  tags,
  method: "delete",
  path: "/status/{id}",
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
