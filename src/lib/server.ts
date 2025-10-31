import { routes } from "./routes";
import type { CreateServerConfig } from "./types";

export type { CreateServerConfig };

export const createServer = (config: CreateServerConfig) => {
  const { port } = config;

  const bun = Bun.serve({
    port,
    fetch(request) {
      const url = new URL(request.url);
      const routeHandler = routes.get(url.pathname);
      if (routeHandler) {
        return routeHandler(request);
      } else {
        return new Response("Not Found", { status: 404 });
      }
    },
  });

  return {
    stop: () => bun.stop(),
  };
};
