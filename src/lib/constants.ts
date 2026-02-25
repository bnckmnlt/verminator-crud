import * as HttpStatusCodes from "stoker/http-status-codes";
import * as HttpStatusPhrases from "stoker/http-status-phrases";
import { createMessageObjectSchema } from "stoker/openapi/schemas";

export const ZOD_ERROR_MESSAGES = {
  REQUIRED: "Required",
  EXPECTED_NUMBER: "Expected number, received nan",
  NO_UPDATES: "No updates provided",
};

// eslint-disable-next-line regexp/no-super-linear-backtracking
export const JSON_REGEX = /```json\s*([\s\S]*?)```/;

export const JSON_BLOCK_REGEX = /(\{[\s\S]*\})/;

export const ZOD_ERROR_CODES = {
  INVALID_UPDATES: "invalid_updates",
};

export const notFoundSchema = createMessageObjectSchema(HttpStatusPhrases.NOT_FOUND);

export const unauthorizedSchema = createMessageObjectSchema(HttpStatusPhrases.UNAUTHORIZED);

export { HttpStatusPhrases };

export { HttpStatusCodes };

export const PROMPT_MODEL = "qwen/qwen3-next-80b-a3b-instruct:free";
