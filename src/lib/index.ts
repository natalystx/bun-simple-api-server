// Core server functionality
export { createServer } from "./server";
export type { CreateServerConfig } from "./server";

// Route handling
export { createRoute } from "./route";
export type { RouteConfig } from "./route";

// Route grouping
export { createRouteGroup } from "./route-group";

// Middleware system
export { applyMiddlewares } from "./middleware";

// Middleware utilities
export {
  createLoggingMiddleware,
  createCorsMiddleware,
  createAuthMiddleware,
  createBodyLoggingMiddleware,
} from "./middleware-utils";

// Routes storage
export { routes } from "./routes";

// Types
export type { Middleware, MiddlewareArray } from "./types";

// Re-export zod for convenience
export { z } from "zod";
