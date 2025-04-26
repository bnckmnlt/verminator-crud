import { createRoute } from "@hono/zod-openapi";
import { jsonContent, jsonContentRequired } from "stoker/openapi/helpers";
import { createErrorSchema, IdParamsSchema } from "stoker/openapi/schemas";
import z from "zod";

import { insertFoodWasteSchema, patchFoodWasteSchema, selectFoodWasteSchema } from "@/db/schema/food-waste";
import { HttpStatusCodes, notFoundSchema } from "@/lib/constants";

const tags = ["Food Waste"];

export const list = createRoute({
  tags,
  path: "/food-waste",
  method: "get",
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectFoodWasteSchema),
      "The list of food waste data",
    ),
  },
});

export const selectOne = createRoute({
  tags,
  path: "/food-waste/{id}",
  method: "get",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectFoodWasteSchema,
      "The requested food waste data",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Food waste data not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertFoodWasteSchema),
      "The validation error(s)",
    ),
  },
});

export const create = createRoute({
  tags,
  path: "/food-waste",
  method: "post",
  request: {
    body: jsonContentRequired(
      insertFoodWasteSchema,
      "The food waste data to create",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectFoodWasteSchema,
      "The food waste data created",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertFoodWasteSchema),
      "The validation error(s)",
    ),
  },
});

export const patch = createRoute({
  tags,
  path: "/food-waste/{id}",
  method: "patch",
  request: {
    params: IdParamsSchema,
    body: jsonContentRequired(
      patchFoodWasteSchema,
      "The food waste data to update",
    ),
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      selectFoodWasteSchema,
      "The food waste data patched",
    ),
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Food waste data not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertFoodWasteSchema),
      "The validation error(s)",
    ),

  },
});

export const remove = createRoute({
  tags,
  path: "/food-waste/{id}",
  method: "delete",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.NO_CONTENT]: {
      description: "The food waste data deleted",
    },
    [HttpStatusCodes.NOT_FOUND]: jsonContent(
      notFoundSchema,
      "Food waste data not found",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(insertFoodWasteSchema),
      "The validation error(s)",
    ),
  },
});

export type ListRoute = typeof list;
export type CreateRoute = typeof create;
export type SelectOneRoute = typeof selectOne;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
