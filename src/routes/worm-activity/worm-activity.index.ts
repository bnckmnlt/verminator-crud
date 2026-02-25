import { createRouter } from "@/lib/create-app";

import * as handlers from "./worm-activity.handlers";
import * as routes from "./worm-activity.routes";

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.selectOne, handlers.selectOne)
  .openapi(routes.create, handlers.create)
  .openapi(routes.patch, handlers.patch)
  .openapi(routes.remove, handlers.remove);

export default router;
