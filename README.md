# Verminator CRUD API

> Automated Vermicomposting System — Backend Service

A production-ready REST API backend for an automated vermicomposting management system. Built on **Cloudflare Workers** using **Hono**, **Drizzle ORM**, **Supabase (PostgreSQL)**, and powered by **OpenAI** for AI-generated compost summaries.

---

## Tech Stack

| Tool                                                                                                                 | Purpose                                 |
| -------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| [Cloudflare Workers](https://workers.cloudflare.com/)                                                                | Serverless edge runtime                 |
| [Hono](https://hono.dev/)                                                                                            | Lightweight web framework               |
| [Drizzle ORM](https://orm.drizzle.team/)                                                                             | Type-safe ORM with Supabase driver      |
| [Supabase](https://supabase.com/)                                                                                    | PostgreSQL database host                |
| [Zod](https://zod.dev/) + [`@hono/zod-openapi`](https://github.com/honojs/middleware/tree/main/packages/zod-openapi) | Schema validation & OpenAPI spec        |
| [Scalar](https://scalar.com/)                                                                                        | Interactive API docs UI                 |
| [OpenRouter API](https://openrouter.ai/)                                                                             | AI-generated compost schedule summaries |
| [Pino](https://getpino.io/) + `hono-pino`                                                                            | Structured request logging              |
| [Wrangler](https://developers.cloudflare.com/workers/wrangler/)                                                      | Cloudflare CLI & dev server             |

---

## Project Structure

```
verminator-crud-api/
├── src/
│   ├── app.ts                 # Hono app setup, middleware, routes
│   ├── env.ts                 # Safe parsing of environment variables
│   ├── db/
│   │   ├── index.ts           # Drizzle + Supabase client
│   │   └── schema.ts          # All table schemas
│   ├── routes/
│   │   ├── compost-schedule/
│   │   ├── notification/
│   │   ├── sensor-readings/
│   │   ├── worm-activity/
│   │   ├── food-waste/
│   │   ├── status-records/
│   │   ├── reading-log/
│   │   └── ai-summary/        # AI prompt endpoints
│   └── lib/
│       ├── create-openrouter.ts
│       └── constants.ts
├── drizzle/                   # Drizzle migration files
├── drizzle.config.ts
├── wrangler.toml
├── .dev.vars                  # Local secrets (never commit)
└── package.json
```

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) `>= 1.0`
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) `v4`
- A [Supabase](https://supabase.com/) project (PostgreSQL)
- A [Cloudflare](https://cloudflare.com/) account
- An [OpenRouter API](https://openrouter.ai/) API key

### 1. Install Dependencies

```bash
bun install
```

### 2. Configure Environment Variables

Create a `.dev.vars` file at the root (for local Wrangler dev):

```env
DATABASE_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"
OPENROUTER_API_KEY=sk-...
```

For production, set these as [Cloudflare Worker Secrets](https://developers.cloudflare.com/workers/configuration/secrets/):

```bash
wrangler secret put DATABASE_URL
wrangler secret put OPENAI_API_KEY
```

### 3. Configure `wrangler.toml`

```toml
name = "verminator-crud-api"
main = "src/index.ts"
compatibility_date = "2025-01-01"
compatibility_flags = [ "nodejs_compat" ]
```

> `nodejs_compat` is required for the Supabase/Postgres drivers to work on Workers.

### 4. Run Migrations

```bash
bunx drizzle-kit generate
bunx drizzle-kit migrate
```

### 5. Start Dev Server

```bash
bun run dev
```

Access the API at `http://localhost:8787`
Access interactive API docs at `http://localhost:8787/reference`

---

## API Routes

| Method | Path                | Description               |
| ------ | ------------------- | ------------------------- |
| GET    | `/schedule`         | List all schedules        |
| POST   | `/schedule`         | Create a schedule         |
| GET    | `/schedule/:id`     | Get a schedule            |
| PATCH  | `/schedule/:id`     | Update a schedule         |
| DELETE | `/schedule/:id`     | Delete a schedule         |
| GET    | `/sensors`          | List sensor readings      |
| POST   | `/sensors`          | Add a reading             |
| GET    | `/worm-activity`    | List worm activity logs   |
| POST   | `/worm-activity`    | Add worm activity         |
| GET    | `/food-waste`       | List food waste entries   |
| POST   | `/food-waste`       | Add food waste entry      |
| GET    | `/notification`     | List notifications        |
| PATCH  | `/notification/:id` | Mark read/removed         |
| GET    | `/status`           | List status records       |
| POST   | `/status`           | Create status record      |
| GET    | `/reading-log`      | List system logs          |
| POST   | `/reading-log`      | Create log entry          |
| POST   | `/prompt/:date`     | AI summary for a schedule |
| POST   | `/summary/:id`      | AI daily digest           |
| GET    | `/reference`        | Scalar API docs UI        |
| GET    | `/doc`              | Raw OpenAPI JSON spec     |

---

## 🔌 Drizzle + Supabase Setup

This project uses the **`postgres` driver** (not `@supabase/supabase-js`) with Drizzle ORM for direct SQL access, which is better suited for Cloudflare Workers' edge environment.

```ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const client = postgres(env.DATABASE_URL, { prepare: false });
export const db = drizzle(client);
```

> `prepare: false` is required when using Supabase's connection pooler (PgBouncer).

The `@supabase/supabase-js` client is used separately only where Supabase Storage or Auth features are needed (e.g., uploading `file_path` assets for food waste or worm activity images).

---

## Deploy

```bash
bun run deploy
```

---

## 🧹 Linting

```bash
bun run lint
bun run lint:fix
```

---

## API Documentation

Once running, visit `/reference` for the full interactive **Scalar** API reference powered by the OpenAPI spec auto-generated via `@hono/zod-openapi`.

---

## License

This project is licensed under the MIT License.
See [LICENSE](LICENSE) for details.

## Author

Developed and maintained by Think I/O.
