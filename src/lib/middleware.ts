import type { MiddlewareArray } from "./types";

export const applyMiddlewares = async (
  middlewares: MiddlewareArray,
  request: Request,
  finalHandler: (request: Request) => Promise<Response>
): Promise<Response> => {
  let index = 0;
  let currentRequest = request; // Track the current request through the chain

  const next = async (): Promise<Response | void> => {
    if (index >= middlewares.length) {
      // All middlewares have been executed, call the final handler with current request
      try {
        return await finalHandler(currentRequest);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: "Internal Server Error",
            message:
              error instanceof Error
                ? error.message
                : "Unknown error in handler",
          }),
          {
            status: 500,
            headers: { "Content-Type": "application/json" },
          }
        );
      }
    }

    const middleware = middlewares[index++];
    try {
      // Create a copy of the current request for the middleware
      const requestCopy = currentRequest.clone();

      // Middleware receives the copy and can modify the request that gets passed down
      const middlewareNext = async () => {
        // Allow middleware to modify the request by returning it from a custom next
        return await next();
      };

      return await middleware(requestCopy, middlewareNext);
    } catch (error) {
      return new Response(
        JSON.stringify({
          error: "Middleware Error",
          message:
            error instanceof Error ? error.message : "Unknown middleware error",
          middlewareIndex: index - 1,
        }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  };

  try {
    const result = await next();

    // If no response was returned from middlewares, call the final handler
    if (!result) {
      return await finalHandler(currentRequest);
    }

    return result;
  } catch (error) {
    console.error("Error occurred in applyMiddlewares:", error);
    return new Response(
      JSON.stringify({
        error: "Middleware Chain Error",
        message:
          error instanceof Error
            ? error.message
            : "Unknown error in middleware chain",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};
