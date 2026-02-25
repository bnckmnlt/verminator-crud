import { createRoute } from "@hono/zod-openapi";
import { jsonContent } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { HttpStatusCodes } from "@/lib/constants";

const tags = ["Prompt"];

export const inference = createRoute({
  tags,
  path: "/prompt/{date}",
  method: "post",
  request: {
    params: z.object({
      date: z.string().datetime({ offset: true }),
    }),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.string(),
      "The inference result",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(z.object({
        date: z.string().datetime({ offset: true }),
      })),
      "The validation error(s)",
    ),
  },
});

export const summary = createRoute({
  tags,
  path: "/summary/{id}",
  method: "post",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.string(),
      "The system summary result",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      "The validation error(s)",
    ),
  },
});

export type InferenceRoute = typeof inference;
export type SummaryRoute = typeof summary;
