# BudgetOurLife dev commands. Run `make help` for the list.

# Load .env (if present) so host commands get DATABASE_URL etc.
ifneq (,$(wildcard .env))
include .env
export
endif

SQLC_VERSION := 1.31.1
SQLC := docker run --rm -v "$(CURDIR)":/src -w /src sqlc/sqlc:$(SQLC_VERSION)
COMPOSE := docker compose -f compose.dev.yaml

.DEFAULT_GOAL := help
.PHONY: help setup dev dev-db down db-reset logs psql \
	migrate-up migrate-down migrate-status migrate-redo migrate-new \
	sqlc sqlc-check test test-race lint check \
	web-install web-dev web-build web-check api-types

help: ## Show this help
	@grep -hE '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "} {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}'

setup: ## First-time setup: .env, Go modules, web packages
	@test -f .env || cp .env.example .env
	go mod download
	cd web && npm install

# ---- Dev stack -------------------------------------------------------------
dev: ## Start Postgres + API with live reload (Ctrl-C to stop)
	$(COMPOSE) up --build

dev-db: ## Start only Postgres in the background
	$(COMPOSE) up -d db

down: ## Stop the dev stack (keeps data)
	$(COMPOSE) down

db-reset: ## Stop the stack and DELETE the dev database volume
	$(COMPOSE) down -v

logs: ## Follow API logs
	$(COMPOSE) logs -f api

psql: ## Open psql in the dev database
	$(COMPOSE) exec db psql -U budget -d budget

# ---- Migrations (goose, embedded in cmd/migrate) ---------------------------
migrate-up: ## Apply all pending migrations
	go run ./cmd/migrate up

migrate-down: ## Roll back the latest migration
	go run ./cmd/migrate down

migrate-status: ## Show applied / pending migrations
	go run ./cmd/migrate status

migrate-redo: ## Roll back and re-apply the latest migration
	go run ./cmd/migrate redo

migrate-new: ## New migration: make migrate-new name=create_households
	@test -n "$(name)" || (echo "usage: make migrate-new name=<snake_case_name>" && exit 1)
	go run ./cmd/migrate create $(name)

# ---- sqlc ------------------------------------------------------------------
sqlc: ## Regenerate Go code from queries/*.sql
	$(SQLC) generate

sqlc-check: ## Fail if generated sqlc code is out of date
	$(SQLC) diff

# ---- Go checks -------------------------------------------------------------
test: ## Run Go tests
	go test ./...

test-race: ## Run Go tests with the race detector
	go test -race ./...

lint: ## go vet + staticcheck
	go vet ./...
	go tool staticcheck ./...

# ---- Web -------------------------------------------------------------------
web-install: ## Install web packages
	cd web && npm install

web-dev: ## Start the Vite dev server (proxies /api to :8080)
	cd web && npm run dev

web-build: ## Production build of the web app
	cd web && npm run build

web-check: ## Typecheck + lint the web app
	cd web && npm run typecheck && npm run lint

api-types: ## Regenerate web/src/api/schema.d.ts from api/openapi.yaml
	cd web && npm run api-types

check: lint test sqlc-check web-check ## Everything CI runs
