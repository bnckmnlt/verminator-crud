import { createRouter } from "@/lib/create-app";

import * as handlers from "./reading-log.handlers";
import * as routes from "./reading-log.routes";

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.create, handlers.create);

export default router;
