import type { InferSelectModel } from "drizzle-orm";

import type { sensorReadings } from "@/db/schema";

type SensorReading = InferSelectModel<typeof sensorReadings>;

export function summarizeReadings(records: SensorReading[]): {
  final_npk: { N: number; P: number; K: number };
  avg_npk: { N: number; P: number; K: number };
  bedding_condition: {
    avg_temp_c: number;
    avg_humidity_pct: number;
    soil_moisture_pct: number;
  };
} {
  const npkValues = { N: [] as number[], P: [] as number[], K: [] as number[] };
  const beddingValues = {
    temp: [] as number[],
    humidity: [] as number[],
    moisture: [] as number[],
  };

  for (const r of records) {
    const data = r.readings as any;

    if (data.npk) {
      npkValues.N.push(Number(data.npk.nitrogen ?? 0));
      npkValues.P.push(Number(data.npk.phosphorus ?? 0));
      npkValues.K.push(Number(data.npk.potassium ?? 0));
    }

    if (data.temperature && data.humidity && data.soil_moisture) {
      beddingValues.temp.push(Number(data.temperature.value ?? 0));
      beddingValues.humidity.push(Number(data.humidity.value ?? 0));
      beddingValues.moisture.push(Number(data.soil_moisture.value ?? 0));
    }
  }

  const avg = (arr: number[]) =>
    arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;

  const last = (arr: number[]) => (arr.length ? arr[arr.length - 1] : 0);

  return {
    final_npk: {
      N: last(npkValues.N),
      P: last(npkValues.P),
      K: last(npkValues.K),
    },
    avg_npk: {
      N: Number(avg(npkValues.N).toFixed(2)),
      P: Number(avg(npkValues.P).toFixed(2)),
      K: Number(avg(npkValues.K).toFixed(2)),
    },
    bedding_condition: {
      avg_temp_c: Number(avg(beddingValues.temp).toFixed(1)),
      avg_humidity_pct: Number(avg(beddingValues.humidity).toFixed(0)),
      soil_moisture_pct: Number(avg(beddingValues.moisture).toFixed(0)),
    },
  };
}
