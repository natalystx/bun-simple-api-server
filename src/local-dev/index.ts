import {
  createServer,
  createRouteGroup,
  createLoggingMiddleware,
  createBodyLoggingMiddleware,
  createCorsMiddleware,
  z,
} from "../lib";

const server = createServer({ port: 3000 });

const api = createRouteGroup("/api", [
  createLoggingMiddleware(),
  createBodyLoggingMiddleware(),
  createCorsMiddleware(),
]);

api.post(
  "/data",
  {
    input: z.object({
      name: z.coerce.string(),
      age: z.coerce.number().min(0),
    }),
    output: z.object({
      received: z.object({
        name: z.coerce.string(),
        age: z.coerce.number().min(0),
      }),
    }),
  },
  async (request: Request) => {
    const body = await request.json();
    return new Response(JSON.stringify({ received: body }), {
      headers: { "Content-Type": "application/json" },
    });
  }
);

process.on("SIGINT", () => {
  console.log("Shutting down server...");
  server.stop();
  process.exit();
});
