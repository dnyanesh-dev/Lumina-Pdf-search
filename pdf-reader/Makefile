# Makefile — Lumina PDF Reader convenience commands
.PHONY: help dev dev-d stop clean restart logs shell db-studio db-migrate db-push db-reset build-prod deploy

## ── Development ────────────────────────────────────────────────

dev: ## Start the dev stack (postgres + hot-reload Next.js)
	docker compose up --build

dev-d: ## Start dev stack in background
	docker compose up --build -d

stop: ## Stop all running containers
	docker compose down

restart: ## Restart containers without rebuilding
	docker compose restart

logs: ## Tail application logs
	docker compose logs -f app

shell: ## Open a shell inside the app container
	docker compose exec app sh

## ── Database ────────────────────────────────────────────────────

db-push: ## Push schema changes to DB (no migration file)
	docker compose exec app npx prisma db push

db-migrate: ## Create and run a new named migration
	docker compose exec app npx prisma migrate dev

db-studio: ## Open Prisma Studio (DB GUI) at http://localhost:5555
	docker compose exec app npx prisma studio

db-reset: ## ⚠️  Reset the database (wipes all data)
	docker compose exec app npx prisma migrate reset --force

## ── Cleanup ─────────────────────────────────────────────────────

clean: ## Remove containers AND all data volumes (full reset)
	docker compose down -v
	rm -rf .next
	find uploads -not -name '.gitkeep' -delete 2>/dev/null || true
	@echo "✅ Clean slate — run 'make dev' to start fresh"

## ── Production ──────────────────────────────────────────────────

build-prod: ## Build the production Docker image
	docker compose -f docker-compose.prod.yml build

deploy: ## Deploy production stack (requires .env.prod)
	@test -f .env.prod || (echo "❌ .env.prod not found — copy .env.example and fill POSTGRES_PASSWORD" && exit 1)
	docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
	@echo "✅ Deployed — app running on port 3000"

## ── Help ────────────────────────────────────────────────────────

help: ## Show this help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
	  | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

.DEFAULT_GOAL := help
