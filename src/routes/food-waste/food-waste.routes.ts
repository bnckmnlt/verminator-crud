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

export const listById = createRoute({
  tags,
  path: "/food-waste/schedule/{id}",
  method: "get",
  request: {
    params: IdParamsSchema,
  },
  responses: {
    [HttpStatusCodes.OK]: jsonContent(
      z.array(selectFoodWasteSchema),
      "The list of food waste data by schedule id",
    ),
    [HttpStatusCodes.UNPROCESSABLE_ENTITY]: jsonContent(
      createErrorSchema(IdParamsSchema),
      "The validation error(s)",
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
    body: {
      content: {
        "multipart/form-data": {
          schema: z.object({
            file: z
              .instanceof(File)
              .refine(file => file.size > 0, {
                message: "Uploaded file must not be empty.",
              }),
            foodWasteScheduleId: z.coerce.number().int().positive(),
            materialStatus: z.enum(["valid", "invalid", "controlled"]),
            confidence: z.coerce.number(),
            classname: z.enum(["fruit_waste", "vegetable_waste", "leaves_dry_material", "paper_cardboard", "eggshells_coffee_grounds", "onion_garlic", "grains_and_bread", "spicy_material", "citrus_peels", "meat_dairy", "foreign_material", "medical_waste"]),
          }),
        },
      },
    },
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
    [HttpStatusCodes.INTERNAL_SERVER_ERROR]: jsonContent(
      createErrorSchema(insertFoodWasteSchema),
      "Internal server error",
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
export type ListByIdRoute = typeof listById;
export type CreateRoute = typeof create;
export type SelectOneRoute = typeof selectOne;
export type PatchRoute = typeof patch;
export type RemoveRoute = typeof remove;
