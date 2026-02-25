import { z } from "zod";

export const PromptResponse = z.object({
  insight: z.string(),
  recommendation: z.string(),
});

export const DailySummaryResponse = z.object({
  temperature: PromptResponse,
  humidity: PromptResponse,
  moisture: PromptResponse,
  nitrogen: PromptResponse,
  phosphorus: PromptResponse,
  potassium: PromptResponse,
});
