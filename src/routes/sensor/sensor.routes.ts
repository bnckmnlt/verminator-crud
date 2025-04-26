import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { insertSensorReadingsSchema, selectSensorReadingsSchema } from "@/db/schema";
import { HttpStatusCodes, notFoundSchema } from "@/lib/constants";

const tags = ["Sensor Readings"];

export const list = createRoute({
  tags,
  path: "/sensors",
  method: "get",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectSensorReadingsSchema),
      "The list of sensor readings",
    ),
  },
});

const SensorReadingLayerSchema = z.object({
  layer: z.enum(["bedding", "compost", "fluid"]),
});

export const listByLayer = createRoute({
  tags,
  path: "/sensors/layer/{layer}",
  method: "get",
  request: {
    params: SensorReadingLayerSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectSensorReadingsSchema),
      "The list of sensor readings",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(SensorReadingLayerSchema),
      "Invalid layer error",
    ),
  },
});

export const create = createRoute({
  tags,
  path: "/sensors",
  method: "post",
  request: {
    body: jsonContentRequired(
      insertSensorReadingsSchema,
      "The sensor reading value to be created",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectSensorReadingsSchema,
      "The created sensor reading",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertSensorReadingsSchema),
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
export type ListByLayerRoute = typeof listByLayer;
export type CreateRoute = typeof create;
export type RemoveRoute = typeof remove;
