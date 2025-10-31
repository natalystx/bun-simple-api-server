import { z } from "zod";

// Server types
export type CreateServerConfig = {
  port: number;
};

// Route types
export type RouteConfig<Input, Output> = {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  path: string;
  handler: (request: Request) => Promise<Response>;
  input?: z.ZodSchema<Input>;
  output: z.ZodSchema<Output>;
};

// Middleware types
export type Middleware = (
  request: Request,
  next: () => Promise<Response | void>
) => Promise<Response | void>;

export type MiddlewareArray = Array<Middleware>;
