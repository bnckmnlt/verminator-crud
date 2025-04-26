import { createRouter } from "@/lib/create-app";

import * as handlers from "./sensor.handlers";
import * as routes from "./sensor.routes";

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.listByLayer, handlers.listByLayer)
  .openapi(routes.create, handlers.create)
  .openapi(routes.remove, handlers.remove);

export default router;
