import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema } from "stoker/openapi/schemas";
import z from "zod";

import { insertReadingLogSchema, selectReadingLogSchema } from "@/db/schema/reading-log";
import { HttpStatusCodes } from "@/lib/constants";

const tags = ["Reading Log"];

export const list = createRoute({
  tags,
  path: "/logs",
  method: "get",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectReadingLogSchema),
      "List of reading logs",
    ),
  },
});

export const create = createRoute({
  tags,
  path: "/logs",
  method: "post",
  request: {
    body: jsonContentRequired(
      insertReadingLogSchema,
      "Reading log to create",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectReadingLogSchema,
      "Created reading log",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertReadingLogSchema),
      "The validation error(s)",
    ),
  },
});

export type ListRoute = typeof list;
export type CreateRoute = typeof create;
