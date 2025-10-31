# Bun API Framework

A lightweight, type-safe HTTP API framework built on top of Bun with middleware support and Zod validation.

## Features

- ✅ **Type-safe** - Full TypeScript support with Zod schema validation
- ✅ **Middleware Chain** - Express-like middleware with request cloning
- ✅ **Auto Validation** - Input/output validation with detailed error messages
- ✅ **Error Handling** - Multi-level error boundaries with proper JSON responses
- ✅ **Modular** - Clean separation of concerns with utility functions
- ✅ **Performance** - Built on Bun for maximum speed

## Quick Start

### Installation

```bash
bun install
```

### Basic Server Setup

```typescript
import {
  createServer,
  createRouteGroup,
  createLoggingMiddleware,
  z,
} from "./src/lib";

// Create server
const server = createServer({ port: 3000 });

// Create API route group with middleware
const api = createRouteGroup("/api", [createLoggingMiddleware()]);

// Define a route
api.post(
  "/users",
  {
    input: z.object({
      name: z.string().min(1),
      email: z.string().email(),
      age: z.number().min(18),
    }),
    output: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      createdAt: z.string(),
    }),
  },
  async (request: Request) => {
    const user = await request.json();

    return new Response(
      JSON.stringify({
        id: crypto.randomUUID(),
        ...user,
        createdAt: new Date().toISOString(),
      }),
      {
        headers: { "Content-Type": "application/json" },
      }
    );
  }
);

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("Shutting down server...");
  server.stop();
  process.exit();
});
```

### Running the Server

```bash
bun run src/local-dev/index.ts
```

## API Reference

### Server Management

#### `createServer(config: CreateServerConfig)`

Creates and starts an HTTP server.

```typescript
const server = createServer({
  port: 3000,
});

// Stop the server
server.stop();
```

**Parameters:**

- `config.port: number` - Port number to listen on

**Returns:**

- `{ stop: () => void }` - Server control object

### Route Groups

#### `createRouteGroup(basePath: string, middlewares?: Middleware[])`

Creates a group of routes with shared base path and middleware.

```typescript
const api = createRouteGroup("/api/v1", [
  createLoggingMiddleware(),
  createCorsMiddleware(),
]);
```

**Parameters:**

- `basePath: string` - Base path for all routes in this group
- `middlewares?: Middleware[]` - Array of middleware functions

**Returns:**

- Route group object with HTTP method functions

### HTTP Methods

All route groups support these HTTP methods:

#### `get(path, schema, handler)`

#### `post(path, schema, handler)`

#### `put(path, schema, handler)`

#### `patch(path, schema, handler)`

#### `delete(path, schema, handler)`

```typescript
api.get(
  "/users/:id",
  {
    input: z.any(), // No input validation for GET
    output: z.object({
      id: z.string(),
      name: z.string(),
    }),
  },
  async (request: Request) => {
    // Handler implementation
  }
);

api.post(
  "/users",
  {
    input: z.object({
      name: z.string(),
      email: z.string().email(),
    }),
    output: z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
    }),
  },
  async (request: Request) => {
    const userData = await request.json();
    // Handler implementation
  }
);
```

**Parameters:**

- `path: string` - Route path (will be combined with base path)
- `schema.input: ZodSchema` - Input validation schema (use `z.any()` for no validation)
- `schema.output: ZodSchema` - Output validation schema
- `handler: (request: Request) => Promise<Response>` - Route handler function

## Middleware

### Built-in Middleware Utilities

#### Logging Middleware

```typescript
import { createLoggingMiddleware } from "./src/lib";

const api = createRouteGroup("/api", [
  createLoggingMiddleware(), // Logs requests and response times
]);
```

#### CORS Middleware

```typescript
import { createCorsMiddleware } from "./src/lib";

const api = createRouteGroup("/api", [
  createCorsMiddleware({
    origin: "*",
    methods: "GET, POST, PUT, DELETE",
    headers: "Content-Type, Authorization",
  }),
]);
```

#### Body Logging Middleware

```typescript
import { createBodyLoggingMiddleware } from "./src/lib";

const api = createRouteGroup("/api", [
  createBodyLoggingMiddleware(), // Logs request bodies for POST/PUT/PATCH
]);
```

#### Auth Middleware

```typescript
import { createAuthMiddleware } from "./src/lib";

const api = createRouteGroup("/api", [
  createAuthMiddleware(async (request) => {
    const token = request.headers.get("Authorization");
    return token === "Bearer valid-token";
  }),
]);
```

### Custom Middleware

Create your own middleware functions:

```typescript
const customMiddleware: Middleware = async (request, next) => {
  // Pre-processing
  console.log("Before request");

  // Get request data safely (middleware receives a clone)
  if (request.method === "POST") {
    const body = await request.json();
    console.log("Request body:", body);
  }

  // Continue to next middleware/handler
  const response = await next();

  // Post-processing (response interception)
  if (response) {
    const newHeaders = new Headers(response.headers);
    newHeaders.set("X-Custom-Header", "value");

    return new Response(response.body, {
      status: response.status,
      headers: newHeaders,
    });
  }

  return response;
};

const api = createRouteGroup("/api", [customMiddleware]);
```

### Middleware Patterns

#### Short-circuiting (Early Return)

```typescript
const authMiddleware: Middleware = async (request, next) => {
  const isAuthorized = checkAuth(request);

  if (!isAuthorized) {
    // Return early, don't call next()
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  return await next(); // Continue if authorized
};
```

#### Request Modification

```typescript
const addUserMiddleware: Middleware = async (request, next) => {
  // Read from cloned request
  const body = await request.json();

  // Add user info to body
  const modifiedBody = {
    ...body,
    userId: getUserId(request),
    timestamp: new Date().toISOString(),
  };

  // Continue with modified data
  return await next();
};
```

## Schema Validation

### Input Validation

```typescript
api.post(
  "/users",
  {
    input: z.object({
      name: z.string().min(1, "Name is required"),
      email: z.string().email("Invalid email format"),
      age: z.number().min(18, "Must be 18 or older"),
      preferences: z
        .object({
          newsletter: z.boolean(),
          theme: z.enum(["light", "dark"]),
        })
        .optional(),
    }),
    output: z.object({
      id: z.string(),
      name: z.string(),
    }),
  },
  handler
);
```

### Output Validation

The framework automatically validates response bodies against the output schema:

```typescript
// This will be validated against the output schema
return new Response(
  JSON.stringify({
    id: "123",
    name: "John Doe",
  }),
  {
    headers: { "Content-Type": "application/json" },
  }
);
```

### Error Responses

Validation errors are automatically formatted:

```json
{
  "error": {
    "name": "ZodError",
    "message": "[{\"code\":\"too_small\",\"path\":[\"age\"],\"message\":\"Must be 18 or older\"}]"
  }
}
```

## Error Handling

The framework provides multiple levels of error handling:

### 1. Middleware Errors

```typescript
const errorProneMiddleware: Middleware = async (request, next) => {
  throw new Error("Something went wrong");
  // Automatically caught and returns 500 with error details
};
```

### 2. Handler Errors

```typescript
api.post("/users", schema, async (request) => {
  throw new Error("Database connection failed");
  // Automatically caught and returns 500
});
```

### 3. Validation Errors

- Input validation failures return `400 Bad Request`
- Output validation failures return `400 Bad Request`
- Method not allowed returns `405 Method Not Allowed`

## Examples

### Complete CRUD API

```typescript
import {
  createServer,
  createRouteGroup,
  createLoggingMiddleware,
  createCorsMiddleware,
  z,
} from "./src/lib";

const server = createServer({ port: 3000 });

// User schema
const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  createdAt: z.string(),
});

const CreateUserSchema = UserSchema.omit({ id: true, createdAt: true });

// In-memory storage
const users: any[] = [];

const api = createRouteGroup("/api/users", [
  createLoggingMiddleware(),
  createCorsMiddleware(),
]);

// GET /api/users
api.get(
  "",
  {
    input: z.any(),
    output: z.array(UserSchema),
  },
  async () => {
    return new Response(JSON.stringify(users), {
      headers: { "Content-Type": "application/json" },
    });
  }
);

// POST /api/users
api.post(
  "",
  {
    input: CreateUserSchema,
    output: UserSchema,
  },
  async (request) => {
    const userData = await request.json();
    const user = {
      ...userData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    users.push(user);

    return new Response(JSON.stringify(user), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  }
);

// GET /api/users/:id (Note: Path parameters need custom parsing)
api.get(
  "/:id",
  {
    input: z.any(),
    output: UserSchema,
  },
  async (request) => {
    const url = new URL(request.url);
    const id = url.pathname.split("/").pop();

    const user = users.find((u) => u.id === id);
    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify(user), {
      headers: { "Content-Type": "application/json" },
    });
  }
);
```

### Testing with curl

```bash
# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'

# Get all users
curl http://localhost:3000/api/users

# Get specific user
curl http://localhost:3000/api/users/123
```

## Best Practices

### 1. Always use proper Content-Type headers

```typescript
return new Response(JSON.stringify(data), {
  headers: { "Content-Type": "application/json" },
});
```

### 2. Handle request body safely in handlers

```typescript
// The framework already validates input, so this is safe
const data = await request.json();
```

### 3. Use middleware for cross-cutting concerns

```typescript
const api = createRouteGroup("/api", [
  createLoggingMiddleware(), // Logging
  createCorsMiddleware(), // CORS
  createAuthMiddleware(authFn), // Authentication
  // Your custom middleware here
]);
```

### 4. Define schemas clearly

```typescript
const schemas = {
  CreateUser: z.object({
    name: z.string().min(1),
    email: z.string().email(),
  }),
  User: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    createdAt: z.string(),
  }),
};
```

### 5. Use proper error responses

```typescript
// Bad
throw new Error("User not found");

// Good
return new Response(
  JSON.stringify({
    error: "User not found",
    code: "USER_NOT_FOUND",
  }),
  {
    status: 404,
    headers: { "Content-Type": "application/json" },
  }
);
```

## Troubleshooting

### Common Issues

1. **"Body already used" errors**

   - The framework handles this automatically by cloning requests for middleware
   - In middleware, always use `await request.json()` on the provided request (which is already a clone)

2. **Validation errors**

   - Check that your schemas match the actual data structure
   - Use `.optional()` for optional fields
   - Use proper Zod types (e.g., `z.coerce.number()` for string-to-number conversion)

3. **Middleware not executing**

   - Ensure you're calling `await next()` in your middleware
   - Check that middleware returns the response from `next()`

4. **Routes not found**
   - Verify the full path (base path + route path)
   - Check HTTP method matches
   - Ensure the route is defined before starting the server

## License

MIT
