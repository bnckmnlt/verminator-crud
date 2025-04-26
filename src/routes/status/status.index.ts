import { createRouter } from "@/lib/create-app";

import * as handlers from "./status.handlers";
import * as routes from "./status.routes";

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.selectOne, handlers.selectOne)
  .openapi(routes.selectByStatusScheduleId, handlers.selectByStatusScheduleId)
  .openapi(routes.create, handlers.create)
  .openapi(routes.patch, handlers.patch)
  .openapi(routes.remove, handlers.remove);

export default router;
