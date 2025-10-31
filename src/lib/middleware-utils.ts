import type { Middleware } from "./types";

// Logging middleware factory
export const createLoggingMiddleware = (): Middleware => {
  return async (request: Request, next) => {
    console.log(`Incoming request: ${request.method} ${request.url}`);
    const start = Date.now();

    const response = await next();

    const duration = Date.now() - start;
    console.log(`Request completed in ${duration}ms`);

    return response;
  };
};

// CORS middleware factory
export const createCorsMiddleware = (
  options: {
    origin?: string;
    methods?: string;
    headers?: string;
  } = {}
): Middleware => {
  const {
    origin = "*",
    methods = "GET, POST, PUT, DELETE, PATCH",
    headers = "Content-Type, Authorization",
  } = options;

  return async (request: Request, next) => {
    const response = await next();

    if (response) {
      const newHeaders = new Headers(response.headers);
      newHeaders.set("Access-Control-Allow-Origin", origin);
      newHeaders.set("Access-Control-Allow-Methods", methods);
      newHeaders.set("Access-Control-Allow-Headers", headers);

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    }

    return response;
  };
};

// Auth middleware factory
export const createAuthMiddleware = (
  authFn: (request: Request) => Promise<boolean>
): Middleware => {
  return async (request: Request, next) => {
    const isAuthenticated = await authFn(request);

    if (!isAuthenticated) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    return await next();
  };
};

// Request body logging middleware
export const createBodyLoggingMiddleware = (): Middleware => {
  return async (request: Request, next) => {
    if (
      request.method === "POST" ||
      request.method === "PUT" ||
      request.method === "PATCH"
    ) {
      try {
        const bodyData = await request.clone().json();
        console.log("Request body:", bodyData);
      } catch (error) {
        console.log("No JSON body or invalid JSON");
      }
    }

    return await next();
  };
};
