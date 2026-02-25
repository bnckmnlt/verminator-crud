import { createRouter } from "@/lib/create-app";

import * as handlers from "./prompt.handlers";
import * as routes from "./prompt.routes";

const router = createRouter()
  .openapi(routes.inference, handlers.inference)
  .openapi(routes.summary, handlers.summary);

export default router;
