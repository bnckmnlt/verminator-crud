import { eq, sql } from "drizzle-orm";
import { zodResponseFormat } from "openai/helpers/zod.mjs";

import type { AppRouteHandler } from "@/lib/types";
import type { SensorReadingResponse } from "@/types/sensor-reading";

import { createDb } from "@/db";
import { compostSchedule, foodWaste, sensorReadings } from "@/db/schema";
import { HttpStatusCodes, PROMPT_MODEL } from "@/lib/constants";
import { createOpenRouter } from "@/lib/create-openrouter";
import { generatePromptResponse } from "@/tools/generate-prompt-response";
import { summarizeReadings } from "@/tools/summarize-readings";
import { PromptResponse } from "@/types/prompt-response";

import type { InferenceRoute, SummaryRoute } from "./prompt.routes";

export const inference: AppRouteHandler<InferenceRoute> = async (c) => {
  const openai = createOpenRouter(c.env);
  const { db } = createDb(c.env);
  const { date } = c.req.valid("param");

  const rawSensorData = await db.query.sensorReadings.findMany();

  const sensorData: SensorReadingResponse[] = rawSensorData.map((item) => {
    let readings: any = item.readings;
    if (typeof readings === "string") {
      try {
        readings = JSON.parse(readings);
      }
      catch {
        readings = {};
      }
    }
    return {
      ...item,
      readings,
    } as SensorReadingResponse;
  });

  const response = await generatePromptResponse(openai, sensorData, date);

  return c.json(response, HttpStatusCodes.OK);
};

export const summary: AppRouteHandler<SummaryRoute> = async (c) => {
  const openai = createOpenRouter(c.env);
  const { db } = createDb(c.env);
  const { id } = c.req.valid("param");

  const schedule = await db.select().from(compostSchedule).where(eq(compostSchedule.id, id));
  if (!schedule[0])
    throw new Error("Schedule not found.");

  const startDate = new Date(schedule[0].createdAt).toISOString().split("T")[0];
  const endDate = schedule[0].dateReleased
    ? new Date(schedule[0].dateReleased).toISOString().split("T")[0]
    : startDate;

  const rawSensorData = await db.select().from(sensorReadings).where(eq(sensorReadings.sensorScheduleId, id));
  const sensorReadingsSummary = summarizeReadings(rawSensorData);

  const [{ feedingCount }] = await db
    .select({
      feedingCount: sql<number>`COUNT(DISTINCT DATE(${foodWaste.createdAt}))`,
    })
    .from(foodWaste)
    .where(eq(foodWaste.foodWasteScheduleId, id));

  const wasteCounts = await db
    .select({
      class: foodWaste.classname,
      count: sql<number>`COUNT(*)`,
    })
    .from(foodWaste)
    .where(eq(foodWaste.foodWasteScheduleId, id))
    .groupBy(foodWaste.classname);

  const wasteSummary = Object.fromEntries(
    wasteCounts.map(({ class: wasteClass, count }) => [wasteClass, count]),
  );

  const compostPrompt = `
    You are an agritech consultant specializing in automated vermicomposting systems in the Philippines, with expertise in African Nightcrawler (ANC) cultivation and tropical waste management.

    TASK:
    Analyze the provided vermicomposting cycle data and return a structured assessment with two components: insight and recommendation.

    OUTPUT FORMAT:
    Return a key-value structure with exactly two keys:
    {
      "insight": "string value with markdown formatting allowed",
      "recommendation": "string value with markdown formatting allowed"
    }

    Both values must be plain strings. Do not wrap the output structure itself in markdown code blocks.

    INSIGHT REQUIREMENTS:

    Provide a comprehensive analytical narrative using markdown formatting compatible with flutter_markdown_widget. Structure your insight using:
    - Paragraphs for flowing narrative text
    - **Bold text** for emphasis on critical metrics or conditions
    - Bullet points (using - or *) for listing related observations
    - Tables (using | pipes and --- separators) for comparing metrics against targets
    - Line breaks for readability

    Begin with a summary paragraph, then present detailed analysis organized by key performance areas. The insight must address:

    Moisture & Humidity Analysis:
    - Evaluate soil moisture levels against the optimal 60-80% range for ANC
    - Assess ambient humidity performance relative to the target 60-80% range
    - Identify any moisture imbalance and its effects on bedding texture, compaction, and drainage
    - Explain how excess moisture or dryness impacts worm respiration and mobility

    Aeration & Oxygen Availability:
    - Assess whether airflow is adequate or restricted within the bedding
    - Determine if anaerobic conditions are developing (indicated by compaction, odor, or slow decomposition)
    - Explain how aeration levels influence microbial activity and decomposition rate

    Nutrient Balance & NPK Profile:
    - Compare final and average NPK values against ideal vermicompost ranges (N: 1.5-2.5%, P: 1.0-2.0%, K: 1.5-2.5%)
    - Identify nutrient imbalances, deficiencies, or excesses
    - Explain how these nutrient levels affect worm health, reproduction, and casting quality
    - Relate feed composition to resulting nutrient output

    Microbial & Biological Performance:
    - Evaluate microbial decomposition efficiency based on compost and vermitea production relative to feed input
    - Assess worm metabolic activity and population health indicators
    - Identify signs of stress or suboptimal conditions affecting decomposition speed

    Tropical Climate Context:
    - Address how Philippine tropical conditions (high heat, monsoon humidity, temperature fluctuations) influenced this cycle
    - Explain seasonal or climate-related challenges observed in the data

    Automation System Performance:
    - Evaluate how automated controls (moisture pumps, humidity regulation, aeration fans) performed
    - Identify whether automation maintained target ranges or contributed to imbalances
    - Note areas where automation succeeded or requires calibration

    Example markdown structure for insight:
    **Cycle Performance Summary:** [Overview paragraph describing overall performance]

    **Environmental Conditions Analysis:**

    | Parameter | Recorded | Target Range | Status |
    |-----------|----------|--------------|--------|
    | Soil Moisture | XX% | 60-80% | [Above/Within/Below] |
    | Humidity | XX% | 60-80% | [Above/Within/Below] |
    | Temperature | XX°C | 25-30°C | [Above/Within/Below] |

    [Paragraph explaining moisture and humidity impacts...]

    **Nutrient Profile Assessment:**

    - **Nitrogen (N):** [value]% - [assessment vs 1.5-2.5% target]
    - **Phosphorus (P):** [value]% - [assessment vs 1.0-2.0% target]
    - **Potassium (K):** [value]% - [assessment vs 1.5-2.5% target]

    [Paragraph explaining nutrient balance and feed composition impacts...]

    **Production Efficiency:**

    [Paragraph discussing compost/vermitea output, conversion rates, and microbial activity...]

    **Automation System Performance:**

    [Paragraph evaluating automated controls and their effectiveness...]

    Use clear, professional language accessible to farm operators while maintaining technical accuracy.

    RECOMMENDATION REQUIREMENTS:

    Provide actionable operational guidance for the next composting cycle using markdown formatting compatible with flutter_markdown_widget. Structure recommendations using:
    - Numbered lists (1., 2., 3.) for sequential steps or priority order
    - Bullet points (- or *) for related action items within each category
    - **Bold text** for critical actions or target values
    - Tables for settings, schedules, or comparative information
    - Clear section organization with descriptive text

    Address each of the following areas with specific, measurable instructions:

    1. Feed Composition Optimization:
    - Adjust the ratio of carbon-rich (browns) to nitrogen-rich (greens) kitchen waste
    - Recommend specific waste types to increase or reduce based on observed nutrient imbalances
    - Specify target C:N ratio (optimal: 20-30:1 for ANC)
    - Address any overfeeding or underfeeding patterns

    2. Bedding Management:
    - Improve bedding structure, porosity, and drainage capacity
    - Recommend bedding amendments (coconut coir, rice hulls, shredded cardboard, etc.)
    - Specify layering techniques to prevent compaction
    - Adjust bedding depth and replacement frequency

    3. Moisture & Humidity Control:
    - Set target soil moisture range (60-80%) with specific adjustment steps
    - Set target ambient humidity range (60-80%) appropriate for current season
    - Calibrate moisture pump frequency and duration
    - Recommend manual moisture checks or adjustments if needed

    4. Aeration Protocol:
    - Define optimal aeration schedule (frequency and duration)
    - Ensure airflow reaches all bedding zones
    - Recommend manual turning or fluffing intervals if needed
    - Address any dead zones or compacted areas

    5. Nutrient Balance Correction:
    - Specify amendments to correct NPK imbalances (e.g., add phosphorus-rich materials if P is low)
    - Recommend mineral or organic supplements if deficiencies are severe
    - Adjust feed inputs to naturally balance nutrients over time

    6. Automation System Tuning:
    - Provide specific settings for moisture pumps (activation threshold, run time)
    - Adjust humidity controller parameters for seasonal conditions
    - Calibrate aeration system timing and intensity
    - Recommend sensor recalibration or maintenance if readings appear inconsistent

    7. Climate Adaptation (Philippine Context):
    - Address monsoon season preparations (drainage, excess moisture management)
    - Provide dry season strategies (moisture retention, cooling measures)
    - Recommend shading, ventilation, or insulation adjustments based on current season

    Example markdown structure for recommendations:
    ### 1. Feed Composition Adjustments

    **Target C:N Ratio:** 25:1

    - Increase carbon-rich materials by [X]%:
      - Add more shredded cardboard
      - Include rice hulls or dried leaves
    - Reduce nitrogen-rich kitchen waste by [X]%
    - Feed in smaller batches: [X] kg every [Y] days

    ### 2. Bedding Management Protocol

    | Action | Specification | Frequency |
    |--------|---------------|-----------|
    | Add coconut coir | [X] kg | Every [Y] weeks |
    | Mix rice hulls | [X]% of bedding volume | At each harvest |
    | Manual fluffing | Top 10cm layer | Every [Y] days |

    ### 3. Moisture & Humidity Control Settings

    **Target Ranges:**
    - Soil Moisture: 65-75%
    - Ambient Humidity: 60-70%

    **Moisture Pump Calibration:**
    - Activation threshold: [X]%
    - Run duration: [X] seconds
    - Frequency: Every [X] hours

    **Manual Checks:**
    - Perform squeeze test daily during first week
    - Adjust pump settings if moisture drifts outside target range

    [Continue with remaining sections...]

    All recommendations must prioritize:
    - Worm health and population growth
    - Faster, more complete decomposition
    - Higher-quality compost and vermitea with balanced NPK
    - System stability under Philippine tropical conditions

    DATA PROVIDED:

    Cycle Overview:
    - Schedule Completion Status: ${schedule[0].isCompleted}
    - Schedule Name: ${schedule[0].scheduleName}
    - Total Feeding Events: ${feedingCount}
    - Cycle Start Date: ${startDate}
    - Cycle End Date: ${endDate}
    - Cycle Duration: [calculated from start/end dates]

    Feed Input:
    - Feed Composition by Waste Type (kg): ${JSON.stringify(wasteSummary)}
    - Total Feed Weight: [sum of wasteSummary values]

    Output Production:
    - Vermicompost (Soil) Produced (kg): ${schedule[0].compostProduced}
    - Vermitea (Leachate) Produced (L): ${schedule[0].juiceProduced}

    Nutrient Analysis (NPK %):
    - Final NPK at Harvest:
      - Nitrogen (N): ${sensorReadingsSummary.final_npk.N}%
      - Phosphorus (P): ${sensorReadingsSummary.final_npk.P}%
      - Potassium (K): ${sensorReadingsSummary.final_npk.K}%
    - Average NPK Throughout Cycle:
      - Nitrogen (N): ${sensorReadingsSummary.avg_npk.N}%
      - Phosphorus (P): ${sensorReadingsSummary.avg_npk.P}%
      - Potassium (K): ${sensorReadingsSummary.avg_npk.K}%

    Environmental Conditions:
    - Bedding Condition Summary:
      - Soil Moisture: ${sensorReadingsSummary.bedding_condition.soil_moisture_pct}% (Target: 60-80%)
      - Ambient Humidity: ${sensorReadingsSummary.bedding_condition.avg_humidity_pct}% (Target: 60-80%)
      - Temperature: ${sensorReadingsSummary.bedding_condition.avg_temp_c}°C (Optimal for ANC: 25-30°C)

    INTERPRETATION NOTES:

    Optimal Ranges (Philippine ANC Vermicomposting):
    - Soil Moisture: 60-80%
    - Ambient Humidity: 60-80%
    - Temperature: 25-30°C
    - C:N Ratio of Feed: 20-30:1
    - Final Vermicompost NPK: N (1.5-2.5%), P (1.0-2.0%), K (1.5-2.5%)
    - Conversion Efficiency: 50-70% of feed weight to vermicompost (over 60-90 days)

    Philippine Climate Considerations:
    - Dry Season (November-May): Higher temperatures, lower humidity, increased evaporation
    - Wet Season (June-October): High humidity, heavy rainfall, risk of waterlogging
    - Year-round high temperatures require consistent moisture management
    - Tropical conditions accelerate decomposition but increase moisture loss

    Analyze the data against these benchmarks and provide insights and recommendations that are specific, actionable, and contextually appropriate for Philippine tropical conditions. Format all output using standard markdown syntax compatible with flutter_markdown_widget (paragraphs, headers with #, tables with |, bullet points with -, numbered lists with 1., bold with **, etc.).
  `;

  const completion = await openai.chat.completions.parse({
    model: PROMPT_MODEL,
    messages: [
      { role: "user", content: compostPrompt },
    ],
    response_format: zodResponseFormat(PromptResponse, "summary_reasoning"),
  });

  const summary_reasoning = completion.choices[0].message;

  if (summary_reasoning.refusal) {
    throw new Error(summary_reasoning.refusal);
  }
  else {
    return c.json(summary_reasoning.parsed, HttpStatusCodes.OK);
  }
};
