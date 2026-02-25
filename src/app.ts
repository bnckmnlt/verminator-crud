import configureOpenAPI from "@/lib/configure-open-api";
import createApp from "@/lib/create-app";
import foodWaste from "@/routes/food-waste/food-waste.index";
import notification from "@/routes/notification/notification.index";
import prompt from "@/routes/prompt/prompt.index";
import readingLog from "@/routes/reading-log/reading-log.index";
import index from "@/routes/route.index";
import schedule from "@/routes/schedule/schedule.index";
import sensor from "@/routes/sensor/sensor.index";
import statusRecord from "@/routes/status/status.index";
import wormActivity from "@/routes/worm-activity/worm-activity.index";

const app = createApp();

configureOpenAPI(app);

const routes = [
  index,
  schedule,
  statusRecord,
  sensor,
  foodWaste,
  wormActivity,
  readingLog,
  notification,
  prompt,
];

routes.forEach((route) => {
  app.route("/", route);
});

export type AppRoutes = typeof routes[number];

export default app;
