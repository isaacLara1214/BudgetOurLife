# BudgetOurLife

A self-hosted budget, debt, and bill-calendar app for two people.
Go + PostgreSQL API, React PWA for iPhone and desktop, offline sync, runs on the home server behind Tailscale.

Planning notes (features, data model, phases) live in the Obsidian vault under `Notes/Budget`.
Work is tracked in the Linear project **BudgetOurLife** (PER-57 onward).

## Stack

| Part | Tech |
| ---- | ---- |
| API | Go (`net/http`, `log/slog`), pgx v5 |
| SQL → Go | [sqlc](https://sqlc.dev) (runs in Docker, no install needed) |
| Migrations | [goose](https://github.com/pressly/goose), embedded in `cmd/migrate` |
| Database | PostgreSQL 17 |
| Web | React + TypeScript + Vite, Mantine, React Router, vite-plugin-pwa |
| API contract | `api/openapi.yaml` → TypeScript types via openapi-typescript |
| Dev tools | `air` (live reload) and `staticcheck` as Go module tools (`go tool ...`) |

## Getting started

Needs Go 1.27+, Node 24+, and Docker Desktop.

```sh
make setup        # creates .env, downloads Go modules, installs web packages
make dev          # Postgres + API with live reload on :8080 (Ctrl-C to stop)
make web-dev      # in a second terminal: web app on http://localhost:5173
```

Check it: http://localhost:5173 shows "API + database OK", and
`curl localhost:8080/api/healthz` returns `{"status":"ok",...}`.

Run `make help` for every command.

## Layout

```
cmd/api/            API entrypoint (config, DB pool, HTTP server, graceful shutdown)
cmd/migrate/        goose migration runner (up, down, status, redo, reset, create)
internal/config/    settings from environment variables
internal/db/        connection pool
internal/db/dbgen/  sqlc-generated code (DO NOT EDIT, run `make sqlc`)
internal/httpapi/   routes, handlers, middleware, JSON helpers
internal/service/   business rules (shared by REST and sync push)
migrations/         goose SQL migrations (embedded into the binary)
queries/            SQL queries that sqlc turns into Go
api/openapi.yaml    API contract
web/                React PWA
```

Request flow: **handler** (parse + respond) → **service** (rules, DB transaction) → **dbgen** (SQL).

## Everyday workflows

### Add a table
1. `make migrate-new name=create_households` → creates `migrations/0000N_create_households.sql`
2. Write the `-- +goose Up` and `-- +goose Down` sections
3. Apply it: `make migrate-up` (the API container also applies pending migrations each time it rebuilds)
4. Check the down path: `make migrate-redo`

Note: while `make dev` runs, air re-applies migrations on every rebuild. To test a `down`, run `make migrate-down` and then `make migrate-status` before saving any other file.

### Add a query
1. Write it in `queries/<table>.sql` with a `-- name: GetAccount :one` header
2. `make sqlc`
3. Call `q.GetAccount(ctx, ...)` from a service

### Change the API contract
1. Edit `api/openapi.yaml`
2. `make api-types` (updates `web/src/api/schema.d.ts`)
3. Use it in the web app: `api.GET('/api/...')` is fully typed

### Before pushing
`make check` runs what CI runs: vet, staticcheck, tests, the sqlc diff, and the web typecheck and lint.

## Conventions (from the Data Model note)
- Money is `bigint` cents. Never floats
- Primary keys are client-generated UUIDs
- Syncable tables have `created_at`, `updated_at`, `deleted_at`, and `version`
- Dates without a time are `date`. Timestamps are `timestamptz`
- Visibility and privacy are enforced on the server, never only in the UI

## Who builds what
Issues labeled `learning` are written by Isaac (AI gives hints and reviews only). `ai-build` issues are built by AI, and `pair` issues are AI-drafted and reviewed by Isaac.
