# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `11673eb` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This repository is an AI-SDLC-generated expense tracker with two separately runnable apps in one repo: a FastAPI 0.115 backend (Python, SQLAlchemy + Alembic migrations, session-based auth) and a Vite + React 19 frontend SPA. The backend implements auth (login/logout/me), categories, and expenses endpoints backed by a database that defaults to local SQLite but is designed to run against PostgreSQL 16 in production (see docker-compose.yml and TESTING.md). The frontend's screens were generated from an approved design and currently run on seeded sample data; a generated OpenAPI-derived client (src/api/client.ts, src/api/schema.ts) exists for wiring screens to the backend. Deployment is automated via GitHub Actions to Google Cloud (Artifact Registry + Firebase Hosting) using Workload Identity Federation.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js (for Vite 6 / React 19 frontend tooling)
- Python 3.12 (matches backend/Dockerfile base image)
- pip
- Docker and Docker Compose (for the PostgreSQL 16 database via docker-compose.yml)
- PostgreSQL 16 (required for backend tests; see TESTING.md)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. Copy .env.example to .env and set the values it defines (e.g. DATABASE_URL, ALLOWED_ORIGINS, SESSION_IDLE_MINUTES) -- do not invent values not present in .env.example.
3. cd frontend && npm install
4. cd backend && pip install -r requirements.txt
5. (Optional, for PostgreSQL instead of the SQLite default) from the repo root run: docker-compose up -d db
6. Start the backend: cd backend && uvicorn app.main:app --reload (it runs Alembic migrations and seeds initial users automatically on startup via the app's lifespan handler).
7. Start the frontend: cd frontend && npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `cd backend && uvicorn app.main:app --reload` | Runs the FastAPI app locally with auto-reload; applies Alembic migrations and seeds users on startup. |
| frontend dev | `cd frontend && npm run dev` | Starts the Vite dev server for the React SPA. |
| frontend build | `cd frontend && npm run build` | Bundles the frontend app for production (does not typecheck). |
| frontend preview | `cd frontend && npm run preview` | Serves the production build locally. |
| db up | `docker-compose up -d db` | Starts a local PostgreSQL 16 container defined in docker-compose.yml. |
| generate API client | `cd frontend && npm run gen:api` | Exports the backend's OpenAPI schema and regenerates the typed frontend API client/schema. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend/` | FastAPI service: app code, Alembic migrations, tests, Dockerfile, requirements. |
| `backend/app/` | Application code: main entrypoint, database setup, models, schemas, auth, routers, seeding, error definitions. |
| `backend/app/routers/` | One router module per API component (auth, categories, expenses). |
| `backend/alembic/` | Alembic migration environment and versioned migration scripts for the schema. |
| `backend/tests/` | Unit and integration tests (pytest), including service-level logic tests. |
| `backend/scripts/` | Utility scripts: exporting the OpenAPI spec, a smoke-test script. |
| `frontend/` | Vite + React SPA: source, static config, end-to-end tests. |
| `frontend/src/` | Application source: screens, blocks (UI building blocks), lib utilities, generated API client. |
| `frontend/src/screens/` | One module per approved screen (SignIn, Register, Expenses, Categories, Settings) plus their tests. |
| `frontend/src/api/` | Generated OpenAPI client and schema (client.ts, schema.ts, openapi.json) used to call the backend. |
| `frontend/src/lib/` | Shared utilities: API base/session-token handling (api.ts), UI components, icons, brand tokens, navigation. |
| `frontend/e2e/` | Playwright end-to-end acceptance tests and support helpers. |
| `.github/workflows/` | CI/CD: deploy.yml builds and pushes the backend image and deploys the frontend to Firebase Hosting on push to main. |
| `.quorq/` | Quorq AI SDLC platform metadata (handoff and project-start records). |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend Pydantic models extend ApiModel (app/api_model.py) so all API JSON uses camelCase while Python code stays snake_case.
- One FastAPI router per approved architecture component, mounted in app/main.py with a shared prefix per feature (e.g. /auth, /categories, /expenses).
- Route handlers delegate to separate, directly-testable functions (e.g. create_expense_for_user, rename_category_for_user) so unit tests can call the logic without going through HTTP.
- Database schema changes are made only via Alembic migrations in backend/alembic/versions/, never via SQLAlchemy create_all.
- Primary keys are string UUIDs (str(uuid4())) across all models.
- Centralized error objects (app/errors.py, e.g. INVALID_EXPENSE, NOT_AUTHENTICATED, CATEGORY_NOT_FOUND) are reused across routers for consistent status codes and messages.
- Frontend screens live one-per-file under src/screens/, each with a colocated *.test.tsx Vitest test.
- Frontend API access goes only through the generated client in src/api/client.ts (from the OpenAPI schema), never raw fetch calls.
- Backend linting/formatting via ruff (ruff.toml); frontend via ESLint (eslint.config.js) and Prettier (.prettierrc).
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `cd backend && pytest` | Runs unit and integration tests; requires PostgreSQL (see TESTING.md) and writes a JUnit report to reports/junit/pytest.xml. |
| backend lint | `cd backend && ruff check .` | Lints the backend Python code. |
| backend format | `cd backend && ruff format .` | Formats the backend Python code. |
| frontend unit tests | `cd frontend && npm test` | Runs Vitest component tests under src/, with coverage and a JUnit report at reports/junit/vitest.xml. |
| frontend e2e tests | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests from frontend/e2e/ (run npm run test:e2e:install first to fetch the browser). |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the frontend app; this gate is enforced during development. |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs tsc --noEmit (not run by npm run build). |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend fails to start because the database can't be prepared. | Ensure alembic.ini and the alembic/ directory are present beside backend/app/ (the Dockerfile copies both); check DATABASE_URL in .env points to a reachable database. |
| Backend defaults to a local SQLite file (app.db) instead of PostgreSQL. | Set DATABASE_URL to a PostgreSQL connection string (e.g. via docker-compose up -d db) since DATABASE_URL defaults to sqlite:///./app.db when unset. |
| Frontend requests are blocked by CORS when calling a non-default backend. | Set ALLOWED_ORIGINS on the backend (comma-separated) to include the frontend's origin; otherwise only http://localhost:5173 and http://127.0.0.1:5173 are allowed. |
| Protected API calls return 401 unexpectedly. | Confirm the session token from POST /auth/login is sent as a Bearer token and that SESSION_IDLE_MINUTES hasn't elapsed without a protected call; sign in again or adjust SESSION_IDLE_MINUTES in .env. |
| npm run build succeeds but the app has type errors. | Run npm run typecheck (tsc --noEmit) separately, since npm run build does not typecheck. |
| backend pytest fails locally. | pytest requires PostgreSQL, not the default SQLite; see TESTING.md for the required database setup before running pytest. |
<!-- sdlc:auto:end troubleshooting -->
