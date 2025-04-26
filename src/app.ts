import readingLog from "@/routes/reading-log/reading-log.index";

import configureOpenAPI from "@/lib/configure-open-api";
import createApp from "@/lib/create-app";
import foodWaste from "@/routes/food-waste/food-waste.index";
import index from "@/routes/route.index";
import schedule from "@/routes/schedule/schedule.index";
import sensor from "@/routes/sensor/sensor.index";
import statusRecord from "@/routes/status/status.index";

const app = createApp();

configureOpenAPI(app);

const routes = [
  index,
  schedule,
  statusRecord,
  sensor,
  foodWaste,
  readingLog,
];

routes.forEach((route) => {
  app.route("/", route);
});

export type AppRoutes = typeof routes[number];

export default app;
