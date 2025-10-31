import { z } from "zod";
import { createRoute } from "./route";
import { applyMiddlewares } from "./middleware";
import type { MiddlewareArray } from "./types";

export const createRouteGroup = (
  basePath: string,
  middlewares: MiddlewareArray = []
) => {
  return {
    post: <Input, Output>(
      path: string,
      schema: {
        input: z.ZodSchema<Input>;
        output: z.ZodSchema<Output>;
      },
      handler: (request: Request) => Promise<Response>
    ) => {
      createRoute({
        method: "POST",
        path: `${basePath}${path}`,
        handler: async (request: Request) => {
          return await applyMiddlewares(middlewares, request, handler);
        },
        input: schema.input,
        output: schema.output,
      });
    },
    get: <Input, Output>(
      path: string,
      schema: {
        input: z.ZodSchema<Input>;
        output: z.ZodSchema<Output>;
      },
      handler: (request: Request) => Promise<Response>
    ) => {
      createRoute({
        method: "GET",
        path: `${basePath}${path}`,
        handler: async (request: Request) => {
          return await applyMiddlewares(middlewares, request, handler);
        },
        input: schema.input,
        output: schema.output,
      });
    },
    delete: <Input, Output>(
      path: string,
      schema: {
        input: z.ZodSchema<Input>;
        output: z.ZodSchema<Output>;
      },
      handler: (request: Request) => Promise<Response>
    ) => {
      createRoute({
        method: "DELETE",
        path: `${basePath}${path}`,
        handler: async (request: Request) => {
          return await applyMiddlewares(middlewares, request, handler);
        },
        input: schema.input,
        output: schema.output,
      });
    },
    put: <Input, Output>(
      path: string,
      schema: {
        input: z.ZodSchema<Input>;
        output: z.ZodSchema<Output>;
      },
      handler: (request: Request) => Promise<Response>
    ) => {
      createRoute({
        method: "PUT",
        path: `${basePath}${path}`,
        handler: async (request: Request) => {
          return await applyMiddlewares(middlewares, request, handler);
        },
        input: schema.input,
        output: schema.output,
      });
    },
    patch: <Input, Output>(
      path: string,
      schema: {
        input: z.ZodSchema<Input>;
        output: z.ZodSchema<Output>;
      },
      handler: (request: Request) => Promise<Response>
    ) => {
      createRoute({
        method: "PATCH",
        path: `${basePath}${path}`,
        handler: async (request: Request) => {
          return await applyMiddlewares(middlewares, request, handler);
        },
        input: schema.input,
        output: schema.output,
      });
    },
  };
};
