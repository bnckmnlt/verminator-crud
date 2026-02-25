import { createRouter } from "@/lib/create-app";

import * as handlers from "./food-waste.handlers";
import * as routes from "./food-waste.routes";

export const router = createRouter()
  .openapi(routes.list, handlers.list)
  .openapi(routes.listById, handlers.listById)
  .openapi(routes.selectOne, handlers.selectOne)
  .openapi(routes.create, handlers.create)
  .openapi(routes.patch, handlers.patch)
  .openapi(routes.remove, handlers.remove);

export default router;
