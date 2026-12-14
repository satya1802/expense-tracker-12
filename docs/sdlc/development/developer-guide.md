# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `2a10a91` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This repository is a Quorq AI SDLC-generated expense tracker, split into an approved frontend and a scaffolded backend. The frontend is a Vite + React 19 SPA (TypeScript, Tailwind CSS, React Router, React Hook Form/Zod) built from an approved screen design and currently running on seeded sample data rather than live API calls. The backend is a FastAPI 0.115 service backed by SQLAlchemy/Alembic migrations (SQLite locally by default, PostgreSQL 16 in the approved stack); no feature architecture was approved yet, so beyond `/health` and the shipped `/auth/login` and `/auth/me` endpoints, routes are typed stub placeholders waiting to be implemented.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for npm/Vite, React 19, TypeScript 5.6 toolchain)
- Python 3.12 (matches backend/Dockerfile)
- pip
- Docker and docker-compose (for the PostgreSQL 16 database defined in docker-compose.yml)
- PostgreSQL 16 (required for backend pytest runs, per TESTING.md; SQLite is used by default for local dev)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. Copy .env.example to .env and fill in required values (see repo root .env.example).
3. Backend: cd backend && pip install -r requirements.txt
4. Optional, for Postgres-backed testing/deployment parity: from the repo root run `docker-compose up -d` to start the postgres:16-alpine 'db' service.
5. Start the backend: cd backend && uvicorn app.main:app --reload (defaults to SQLite at ./app.db if DATABASE_URL is not set; applies Alembic migrations and seeds users on startup).
6. Frontend: cd frontend && npm install
7. Start the frontend: npm run dev (Vite dev server, default origin http://localhost:5173, already allowed by backend CORS).
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `cd backend && uvicorn app.main:app --reload` | Runs the FastAPI app locally; applies Alembic migrations and seeds initial users on startup (app/main.py, app/seed.py). |
| frontend dev | `cd frontend && npm run dev` | Starts the Vite dev server for the React SPA. |
| frontend build | `cd frontend && npm run build` | Bundles the app with Vite; does not run type-checking. |
| frontend preview | `cd frontend && npm run preview` | Serves the production build locally. |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs tsc --noEmit to type-check the frontend. |
| generate API client | `cd frontend && npm run gen:api` | Exports the backend's OpenAPI spec and regenerates frontend/src/api/schema.ts from it. |
| db up | `docker-compose up -d` | Starts the PostgreSQL 16 'db' service defined in docker-compose.yml. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/` | FastAPI service: app code, Alembic migrations, Dockerfile, tests, helper scripts. |
| `backend/app` | Application package: main.py (entrypoint/lifespan), database.py (engine/session), models.py (SQLAlchemy models), schemas.py (Pydantic/ApiModel schemas), auth.py (login/me endpoints), seed.py, api_model.py, routers/. |
| `backend/alembic` | Alembic migration environment and versioned migration scripts (source of truth for the DB schema). |
| `backend/tests` | Pytest suite (unit/ and integration/), with conftest.py fixtures. |
| `backend/scripts` | Developer scripts: export_openapi.py (dumps OpenAPI JSON) and smoke.py. |
| `frontend/` | Vite + React 19 single-page app implementing the approved screen designs. |
| `frontend/src` | App source: blocks/ (page and UI building blocks), lib/ (api, icons, navigate, ui helpers), api/ (generated client and schema), main.tsx entrypoint, index.css. |
| `frontend/e2e` | Playwright acceptance test specs and support fixtures. |
| `.devcontainer` | VS Code devcontainer configuration for a consistent dev environment. |
| `.quorq` | Quorq platform metadata (handoff.json) describing how this repo was generated/handed off. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Every Pydantic model extends ApiModel (app/api_model.py), which serializes to camelCase JSON while the Python code stays snake_case.
- Backend routes are organized one router per architecture component (backend/app/routers/), included into app/main.py.
- Unimplemented routes return a typed StubResponse placeholder (status 'not_implemented') rather than failing, so the API stays startable and its OpenAPI document complete.
- Database schema changes go through Alembic migrations (backend/alembic/versions/); the app runs `alembic upgrade head` on startup rather than using create_all.
- Backend linting/formatting via ruff (ruff.toml); frontend linting/formatting via ESLint (eslint.config.js) and Prettier (.prettierrc).
- Frontend API calls go exclusively through the generated client in src/api/client.ts (regenerated via `npm run gen:api`), never raw fetch.
- Session auth token is stored in localStorage and sent as a bearer token on API calls, ahead of a shared project-id bearer (frontend/src/lib/api.ts).
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `cd backend && pytest` | Runs the pytest suite (requires PostgreSQL; see TESTING.md). Writes a JUnit report to reports/junit/pytest.xml. |
| backend lint | `cd backend && ruff check .` | Lints the backend code with ruff. |
| backend format check | `cd backend && ruff format .` | Formats backend code with ruff. |
| frontend unit tests | `cd frontend && npm run test` | Runs Vitest component tests beside the components they cover, with coverage and a JUnit report. |
| frontend e2e tests | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests from e2e/; boots backend and frontend locally unless E2E_BASE_URL is set. Run `npm run test:e2e:install` first to fetch the Chromium browser. |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the frontend; used as a gate during development. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend fails to start with an error about alembic.ini missing. | Ensure alembic.ini and the alembic/ directory stay beside backend/app/ (the Dockerfile copies both); do not delete them. |
| `pytest` run from backend/ fails to import app. | Run pytest from the backend/ directory so pytest.ini's `pythonpath = .` takes effect, or ensure backend is your working directory. |
| Backend tests fail or are skipped referencing PostgreSQL. | Backend tests require PostgreSQL per TESTING.md; start it with `docker-compose up -d` from the repo root and set DATABASE_URL accordingly before running pytest. |
| Frontend requests are blocked by CORS when the API is on another origin. | Set the backend's ALLOWED_ORIGINS environment variable to the frontend's origin (comma-separated list); defaults only allow http://localhost:5173 and http://127.0.0.1:5173. |
| `npm run build` succeeds but the app breaks under stricter type-checking. | Run `npm run typecheck` (tsc --noEmit) separately, since `npm run build` does not type-check. |
| Playwright e2e tests fail to boot the backend. | Ensure backend dependencies are installed into backend/.venv (the config invokes `.venv/bin/python -m uvicorn ...`), since Playwright's webServer expects that path when E2E_BASE_URL is unset. |
<!-- sdlc:auto:end troubleshooting -->
