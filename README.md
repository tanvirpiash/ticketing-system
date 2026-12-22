# Ticketing System

Customer complaint & incident ticketing: create tickets for customers, route them to teams,
assign tasks, keep notes/attachments and track resolution on a dashboard.

## Stack

| Layer     | Tech                                                                 |
| --------- | -------------------------------------------------------------------- |
| Runtime   | [Bun](https://bun.sh) (package manager, scripts and Next.js runtime) |
| Framework | Next.js 16 (App Router, `proxy.ts`), React 19                        |
| Language  | TypeScript 7 (native `tsc`), strict                                  |
| API       | tRPC 11 at `/api/trpc` + TanStack Query 5                            |
| Auth      | Better Auth (username + password, `admin` role) at `/api/auth/*`     |
| Database  | PostgreSQL via Drizzle ORM — PGlite locally, Neon on Vercel          |
| UI        | Base UI + Tailwind CSS 4                                             |
| Tooling   | oxlint, oxfmt                                                        |

## Getting started

```bash
bun install
cp .env.example .env.local
# set BETTER_AUTH_SECRET (openssl rand -base64 32)
bun run dev
```

With no `DATABASE_URL`, an embedded **PGlite** database is created in `./.pglite`, migrated and
seeded automatically on first start (`src/instrumentation.ts`). Demo accounts:

| Username | Password      | Role  | Team             |
| -------- | ------------- | ----- | ---------------- |
| `admin`  | `admin12345`  | admin | Customer Support |
| `agent`  | `password123` | user  | Customer Support |
| `noc`    | `password123` | user  | NOC              |

Stop the dev server before running `db:*` scripts against PGlite (it is single-process).
Delete `./.pglite` to start over.

## Scripts

| Script                | What it does                                           |
| --------------------- | ------------------------------------------------------ |
| `bun run dev`         | Next.js dev server (Bun runtime)                       |
| `bun run build/start` | Production build / server                              |
| `bun run typecheck`   | `next typegen` + `tsc --noEmit` (TypeScript 7)         |
| `bun run lint`        | oxlint (`lint:fix` to auto-fix)                        |
| `bun run format`      | oxfmt (`format:check` in CI)                           |
| `bun run db:generate` | Generate a SQL migration from `src/server/db/schema`   |
| `bun run db:migrate`  | Apply migrations (Neon if `DATABASE_URL`, else PGlite) |
| `bun run db:seed`     | Seed demo data into an empty database                  |
| `bun run db:studio`   | Drizzle Studio                                         |

## Deploying to Vercel + Neon

Production runs on Vercel (Bun runtime, functions in `sin1` Singapore) with a Neon Postgres database
(`ticketing-system-db`, also in Singapore) provisioned through the Vercel Marketplace.

- **Database env** (`DATABASE_URL` pooled, `DATABASE_URL_UNPOOLED` direct, …) is injected by the Neon
  integration for Production, Preview and Development.
- **Auth env**: `BETTER_AUTH_SECRET` (Production and Preview, different values). `BETTER_AUTH_URL` is optional —
  on Vercel the auth base URL and trusted origins are derived from `VERCEL_PROJECT_PRODUCTION_URL` /
  `VERCEL_BRANCH_URL` / `VERCEL_URL`, so preview deployments work too.
- **Build**: `vercel.json` installs with `bun install --frozen-lockfile` and runs `bun run vercel-build`
  (= `db:migrate` over the unpooled connection, `db:seed` — demo data, only if the database is empty — then `next build`). Every push to `master` deploys.
- **Demo mode** (default; `DEMO_MODE=off` disables it): the sign-in page shows **Try the demo**, which signs in
  as the seeded `admin` via a server action (the password never reaches the browser). The shared demo account
  can't have its password, role, ban status or profile changed.
- **Nightly reset**: Vercel Cron (`vercel.json` → `0 18 * * *` UTC = 00:00 Asia/Dhaka) calls
  `/api/cron/reset-demo`, authorised with `CRON_SECRET`. It truncates every table — users, sessions, tickets and
  attachment files (stored in Postgres) — and reloads the demo data from `seed.ts`. Run it by hand with
  `bun run db:reset`.
- **Real (non-demo) use**: set `DEMO_MODE=off`, then create the first admin once on the empty database:

   ```bash
   vercel env pull .env.production.local --environment=production
   ADMIN_PASSWORD='choose-a-strong-one' bun --env-file=.env.production.local run db:bootstrap
   rm .env.production.local
   ```

## Design

- Tokens live in `src/app/globals.css` (Tailwind 4 `@theme inline` over CSS variables): light and dark
  values for `background`, `card`, `primary`, `muted`, `accent`, `border`, `destructive`, `success`, `warning`,
  `info`, `brand-accent`, `sidebar*`. Components use only these semantic utilities, never palette colours.
- Palette and look follow Scoutly's “Field Journal”: forest primary/chrome, paper surfaces, terracotta accent,
  Fraunces for titles, Geist for text, Geist Mono `eyebrow` labels.
- Theme: Light / Dark / System switch in the top bar (`src/components/theme`), applied before first paint.

## Project layout

```
src/
  app/                    routes (App Router)
    api/auth/[...all]     Better Auth handler
    api/trpc/[trpc]       tRPC handler
    api/attachments/[id]  authenticated file download
    (withNav)/            signed-in app (dashboard, tickets, configure, profile)
    sign-in/
  components/ui/          Base UI + Tailwind components
  lib/                    auth (server/client), session helpers, formatting, URLs
  proxy.ts                optimistic auth redirect (Next 16 "middleware")
  server/
    api/                  tRPC init, routers, root router
    db/                   Drizzle schema, client (PGlite/Neon), migrate, seed
  trpc/                   React + RSC tRPC clients
drizzle/                  SQL migrations
```

## Domain notes

- **Tickets** get a reference like `TKT-001000`, belong to a customer and are assigned to a **team**.
  Routes: `/tickets/{clientCode}:{branchCode}/{refNo}`.
- **Tasks** are assigned to members of the ticket's team; only the assignee (or an admin) can
  reassign/complete them. A ticket can only be **forwarded** or **closed** when it has no open tasks.
- Every action is written to the ticket **activity log** (also used for public/private notes).
- **Attachments** (images, PDF, DOC/DOCX, TXT; 5 MB max) are stored in Postgres and served from
  `/api/attachments/{id}`.
- **Configure** (admins only): lookup lists, teams, team members, customers and users.
