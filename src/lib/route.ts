import { z } from "zod";
import { routes } from "./routes";
import type { RouteConfig } from "./types";

export type { RouteConfig };

export const createRoute = <Input, Output>(
  config: RouteConfig<Input, Output>
) => {
  routes.set(config.path, async (request: Request) => {
    if (request.method !== config.method) {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const json = await request
      .clone()
      .json()
      .catch(() => null);

    if (config.input) {
      const result = config.input.safeParse(json);
      if (!result.success) {
        return new Response(JSON.stringify({ error: result.error }), {
          status: 400,
        });
      }
    }

    const response = await config.handler(request);

    // Skip output validation for error responses (status >= 400)
    if (response.status >= 400) {
      return response;
    }

    const bodyResult = await response
      .clone()
      .json()
      .catch(() => null);

    if (config.output) {
      const result = config.output.safeParse(bodyResult);
      if (!result.success) {
        return new Response(JSON.stringify({ error: result.error }), {
          status: 400,
        });
      }
    }

    return response;
  });
};
