import OpenAI from "openai";

import type { Environment } from "@/env";

export function createOpenRouter(env: Environment) {
  const openai = new OpenAI({
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: env.OPENROUTER_API_KEY,
  });

  return openai;
}
