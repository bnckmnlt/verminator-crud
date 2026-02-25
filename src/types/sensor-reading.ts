export type ReadingLayer = "bedding" | "compost" | "fluid";

interface BaseSensorReadingResponse {
  id: number | null;
  sensorScheduleId: number | null;
  layer: ReadingLayer;
  createdAt: string | null;
}

export type SensorReadingResponse =
  | (BaseSensorReadingResponse & {
    layer: "bedding";
    readings: BeddingReadings;
  })
  | (BaseSensorReadingResponse & {
    layer: "compost";
    readings: CompostReadings;
  })
  | (BaseSensorReadingResponse & {
    layer: "fluid";
    readings: FluidReadings;
  });

interface BeddingReadings {
  temperature: { unit: "C"; value: number };
  humidity: { unit: "%"; value: number };
  soil_moisture: { unit: "%"; value: number };
}

interface CompostReadings {
  npk: {
    unit: "%";
    nitrogen: number;
    potassium: number;
    phosphorus: number;
  };
  compost_weight: { unit: "Kilo"; value: number };
}

interface FluidReadings {
  juice_weight: { unit: "Liters"; value: number };
  reservoir_weight: { unit: "Liters"; value: number };
}
