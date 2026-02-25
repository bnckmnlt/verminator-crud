import type { ReadingLayer, SensorReadingResponse } from "@/types/sensor-reading";

export function getAverageValues(
  data: SensorReadingResponse[],
  layer: ReadingLayer,
): string {
  let readingAverage: string = "Unknown";

  switch (layer) {
    case "bedding":
      const beddingReadings
        = data.filter(item => item.layer === "bedding") ?? [];

      const averageTemp
        = beddingReadings.length > 0
          ? beddingReadings.reduce(
            (acc, item) => acc + item.readings.temperature.value,
            0,
          ) / beddingReadings.length
          : null;

      const averageHumidity
        = beddingReadings.length > 0
          ? beddingReadings.reduce(
            (acc, item) => acc + item.readings.humidity.value,
            0,
          ) / beddingReadings.length
          : null;

      const averageSoilMoisture
        = beddingReadings.length > 0
          ? beddingReadings.reduce(
            (acc, item) => acc + item.readings.soil_moisture.value,
            0,
          ) / beddingReadings.length
          : null;

      readingAverage = `[Average Bedding Condition for the Day] Temperature: ${averageTemp?.toFixed(2)} °C, Humidity: ${averageHumidity?.toFixed(2)}%, Soil Soil Moisture: ${averageSoilMoisture?.toFixed(2)}%`;

      break;
    case "compost":
      const compostReadings
        = data.filter(item => item.layer === "compost") ?? [];

      const averageNitrogen
        = compostReadings.length > 0
          ? compostReadings.reduce(
            (acc, item) => acc + item.readings.npk.nitrogen,
            0,
          ) / compostReadings.length
          : null;

      const averagePhosphorus
        = compostReadings.length > 0
          ? compostReadings.reduce(
            (acc, item) => acc + item.readings.npk.phosphorus,
            0,
          ) / compostReadings.length
          : null;

      const averagePotassium
        = compostReadings.length > 0
          ? compostReadings.reduce(
            (acc, item) => acc + item.readings.npk.potassium,
            0,
          ) / compostReadings.length
          : null;

      readingAverage = `[Average Compost Condition for the Day] Nitrogen: ${averageNitrogen?.toFixed(2)}, Phosphorus: ${averagePhosphorus?.toFixed(2)}, Potassium: ${averagePotassium?.toFixed(2)}`;

      break;
    default:
      break;
  }

  return readingAverage;
}
