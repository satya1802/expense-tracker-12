# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `6080168` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
This repository holds a generated Expense Tracker application: a FastAPI backend (backend/) and a Vite + React 19 single-page frontend (frontend/). The frontend is a fully-approved UI built from reviewed screen designs and currently runs against seeded sample data rather than live API calls. The backend was generated from no yet-approved architecture beyond a health check, authentication/session handling, and a categories endpoint; most other routes are typed stubs that return a placeholder response until implemented. The backend uses SQLAlchemy models with Alembic migrations (SQLite by default locally, PostgreSQL in deployment/tests), bcrypt/JWT-based session auth, and is containerized via a Dockerfile that runs migrations on startup. The frontend talks to the backend through a generated openapi-fetch client. CI/CD (.github/workflows/deploy.yml) builds and pushes the backend image to Google Artifact Registry and deploys the frontend to Firebase Hosting using Workload Identity Federation.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Python 3.12
- pip
- Node.js (compatible with Vite 6 / React 19, per frontend/package.json)
- npm
- PostgreSQL 16 (required for backend tests and production; see TESTING.md)
- Docker (to use docker-compose.yml or build backend/Dockerfile)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository.
2. Copy .env.example to .env and fill in required values (e.g. DATABASE_URL, ALLOWED_ORIGINS, SESSION_IDLE_MINUTES) as needed for your environment.
3. cd backend && pip install -r requirements.txt
4. (Optional, for Postgres-backed local/testing use) docker compose up -d db from the repo root to start a local PostgreSQL 16 instance, then set DATABASE_URL to point at it.
5. Start the backend: uvicorn app.main:app --reload (runs Alembic migrations and seeds initial users automatically on startup).
6. In a separate shell: cd frontend && npm install
7. Start the frontend: npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev server | `cd backend && uvicorn app.main:app --reload` | Runs the FastAPI app locally; on startup it applies Alembic migrations and seeds initial users/categories. |
| frontend dev server | `cd frontend && npm run dev` | Starts the Vite dev server for the React SPA (seeded sample data, not yet wired to the backend for most screens). |
| frontend build | `cd frontend && npm run build` | Bundles the frontend for production. Does not typecheck (see npm run typecheck). |
| frontend preview | `cd frontend && npm run preview` | Serves the production build locally for manual verification. |
| regenerate API client | `cd frontend && npm run gen:api` | Exports the backend's OpenAPI spec and regenerates the typed frontend API client/schema from it. |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `backend` | FastAPI service: app code, Alembic migrations, tests, Dockerfile. |
| `backend/app` | Application package: entrypoint (main.py), models, schemas, auth, database session handling, and routers. |
| `backend/alembic` | Alembic migration environment and versioned schema migrations (alembic/versions). |
| `backend/tests` | Pytest unit and integration tests for auth and categories. |
| `backend/scripts` | Utility scripts, including exporting the OpenAPI spec and a smoke test. |
| `frontend` | Vite + React 19 single-page application (the approved, generated UI). |
| `frontend/src` | Frontend source: screens, reusable blocks, API client, and shared libs. |
| `frontend/src/screens` | One module per approved screen (SignIn, Register, Expenses, Categories, Settings). |
| `frontend/src/blocks` | Reusable page/layout building blocks, theme and skin definitions used by the screens. |
| `frontend/src/api` | Generated OpenAPI client, schema types, and the committed openapi.json spec. |
| `frontend/src/lib` | Shared utilities: API base URL/session token handling, brand tokens, icons, navigation. |
| `frontend/e2e` | Playwright end-to-end acceptance specs. |
| `.github/workflows` | CI/CD: builds and pushes the backend image, builds and deploys the frontend to Firebase Hosting on push to main. |
| `.devcontainer` | Dev container configuration for a consistent local development environment. |
| `.quorq` | Quorq platform metadata (handoff and project-start records), not application code. |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend Pydantic models extend ApiModel (app/api_model.py) so API JSON is camelCase while Python code stays snake_case.
- One FastAPI router per architecture component under backend/app/routers/, included explicitly in main.py.
- Unimplemented routes return a typed StubResponse placeholder rather than failing, keeping the service startable and the OpenAPI document complete.
- One SQLAlchemy model class per entity in backend/app/models.py; schema changes are made only via Alembic migrations, never via create_all.
- Session tokens are never stored directly: only their SHA-256 hash is persisted (models.Session.token_hash), and session validity/expiry is checked against the database, not the token.
- Frontend: one module per approved screen under src/screens, with component tests colocated beside the screens/components they cover.
- Frontend API calls go exclusively through the generated client in src/api/client.ts (from the OpenAPI spec), not raw fetch.
- Backend code is linted/formatted with ruff; frontend code is linted with ESLint and formatted with Prettier.
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend tests | `cd backend && pytest` | Runs unit and integration tests (requires a PostgreSQL database; see TESTING.md). Writes a JUnit report to reports/junit/pytest.xml. |
| backend lint | `cd backend && ruff check .` | Lints backend Python code. |
| backend format check | `cd backend && ruff format .` | Formats backend Python code with ruff. |
| frontend unit tests | `cd frontend && npm test` | Runs Vitest component tests (jsdom), writing coverage and a JUnit report to reports/junit/vitest.xml. |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint across the frontend app; this is the gate the platform runs during development. |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs tsc --noEmit; not run automatically by npm run build. |
| frontend e2e tests | `cd frontend && npm run test:e2e:install && npm run test:e2e` | Installs the Chromium browser then runs Playwright acceptance tests from e2e/, booting the backend and a preview build locally unless E2E_BASE_URL is set. |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| pytest fails to connect to a database when running backend tests. | Backend tests require PostgreSQL, not the default SQLite. Start a local Postgres (e.g. via docker compose up -d db) and point DATABASE_URL at it, per TESTING.md. |
| Frontend dev server calls to the backend are blocked by CORS. | The backend only allows http://localhost:5173 and http://127.0.0.1:5173 by default. If serving the frontend from another origin, set ALLOWED_ORIGINS on the backend to a comma-separated list including that origin. |
| npm run build succeeds but the app has type errors. | npm run build does not typecheck. Run npm run typecheck (tsc --noEmit) explicitly to catch issues before they reach deployment. |
| Backend fails to start with an error about alembic.ini or migrations missing. | main.py requires alembic.ini and the alembic/ directory beside backend/app; ensure they are present (the Dockerfile copies both into the image). |
| Playwright e2e tests fail immediately with a missing browser error. | Run npm run test:e2e:install once before npm run test:e2e to fetch the Chromium browser Playwright needs. |
| A call to an unimplemented endpoint returns 401 instead of 404 when not signed in. | This is intentional (backend/app/main.py's 404 handler): any protected path, implemented or not, must refuse an unauthenticated caller with 401 rather than revealing a 404. Sign in via POST /auth/login and send the returned token as a Bearer header. |
<!-- sdlc:auto:end troubleshooting -->
