import { createRouter } from "@/lib/create-app";

import * as handlers from "./notification.handlers";
import * as routes from "./notification.routes";

const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.selectOne, handlers.selectOne)
  .openapi(routes.patch, handlers.patch)
  .openapi(routes.remove, handlers.remove);

export default router;
