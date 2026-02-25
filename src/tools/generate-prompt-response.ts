import type OpenAI from "openai";

import { zodResponseFormat } from "openai/helpers/zod.mjs";

import type { SensorReadingResponse } from "@/types/sensor-reading";

import { PROMPT_MODEL } from "@/lib/constants";
import { DailySummaryResponse } from "@/types/prompt-response";

import { getAverageValues } from "./get-average-values";

export async function generatePromptResponse(
  openai: OpenAI,
  sensorData: SensorReadingResponse[],
  date: string,
): Promise<any> {
  const targetDateRecord = sensorData?.filter((item) => {
    const targetDateStr = new Date(date).toISOString().slice(0, 10);
    const itemDateStr = item.createdAt
      ? new Date(item.createdAt).toISOString().slice(0, 10)
      : null;
    return itemDateStr === targetDateStr;
  });

  const beddingReadingAverage = getAverageValues(targetDateRecord ?? [], "bedding");
  const compostReadingAverage = getAverageValues(targetDateRecord ?? [], "compost");

  const completion = await openai.chat.completions.parse({
    model: PROMPT_MODEL,
    messages: [
      {
        role: "user",
        content: `
          [DAY DATA]:
          ${beddingReadingAverage}
          ${compostReadingAverage}

          Analyze the provided data about the system conditions. Generate insights specific to vermicomposting using African Nightcrawler worms. Focus on temperature, humidity, and moisture in the bedding layer. Also, provide parameter-specific suggestions for nutrient conditions (nitrogen, phosphorus, potassium) to improve soil produce. Respond strictly in valid JSON format only (use double quotes, no backticks, no markdown). Do not use single quotes or wrap the response with triple backticks. Make the recommendations relevant for objects or materials that can be found in the Philippines.
          
          EXAMPLE RESPONSE:
          {
            "potassium": {
              "insight": "Potassium levels are optimal for microbial health (>10% required)",
              "recommendation": "Maintain current balance, though incorporating compost tea made from wood ash could serve as a beneficial supplement if needed."
            }
          }
        `,
      },
    ],
    response_format: zodResponseFormat(DailySummaryResponse, "daily_summary_response"),
  });

  const daily_summary_response = completion.choices[0].message;

  if (daily_summary_response.refusal) {
    throw new Error(daily_summary_response.refusal);
  }
  else {
    return daily_summary_response.parsed;
  }
}
