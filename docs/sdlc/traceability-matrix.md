# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Register a private account with email and password | US-001, US-001-T1, US-001-T2, US-001-T3 | 1 | POST /auth/register, api_backend, database, users, web_frontend | frontend/playwright.config.ts, frontend/src/api/openapi.json, frontend/src/api/schema.ts, frontend/src/blocks/auth-form.tsx, frontend/src/blocks/auth-page.tsx +20 more | 652f07c | delivered | failed | 0 | No tests | 0/3 tested · 0/3 passing | 11673ebe777d |
| US-002 | EPIC-001 | Sign in and sign out | US-002, US-002-T1, US-002-T2, US-002-T3 | 1 | POST /auth/login, POST /auth/logout, api_backend, database, sessions, users, web_frontend | .env.example, README.md, backend/alembic/versions/0002_sessions.py, backend/app/auth.py, backend/app/errors.py +13 more | 63dafaa | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | 11673ebe777d |
| US-003 | EPIC-001 | See only my own expenses | US-003 | 4 | GET /categories, GET /expenses, api_backend, categories, database, expenses, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-004 | EPIC-001 | Delete my account and data | US-004 | 4 | DELETE /account, api_backend, categories, database, expenses, sessions, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-005 | EPIC-002 | Log a new expense | US-005, US-005-T1, US-005-T2, US-005-T3 | 2 | POST /expenses, api_backend, categories, database, expenses, web_frontend | backend/alembic/versions/0003_expenses.py, backend/app/errors.py, backend/app/main.py, backend/app/models.py, backend/app/routers/expenses.py +7 more | cf86790 | delivered | succeeded | 0 | No tests | 0/5 tested · 0/5 passing | 11673ebe777d |
| US-006 | EPIC-003 | View my expenses in a list | US-006 | 2 | GET /expenses, api_backend, expenses, web_frontend | backend/app/routers/expenses.py, backend/app/schemas.py, backend/tests/integration/test_expenses.py, backend/tests/unit/test_expenses.py, frontend/src/api/openapi.json +3 more | 1941307 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 11673ebe777d |
| US-007 | EPIC-003 | Filter expenses by date range and category | US-007 | 3 | GET /expenses, api_backend, categories, expenses, web_frontend | — | — | not started | not run | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-008 | EPIC-003 | See a running total of filtered expenses | US-008 | 3 | expenses, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-009 | EPIC-004 | Edit an expense | US-009 | 3 | PATCH /expenses/{id}, api_backend, database, expenses, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-010 | EPIC-004 | Delete an expense | US-010 | 3 | DELETE /expenses/{id}, api_backend, expenses, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-005 | Start with default categories | US-011 | 1 | GET /categories, api_backend, categories, database | backend/alembic/versions/0002_categories.py, backend/app/auth.py, backend/app/main.py, backend/app/models.py, backend/app/routers/categories.py +7 more | ee6cfa5 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 11673ebe777d |
| US-012 | EPIC-005 | Add and edit personal categories | US-012 | 2 | PATCH /categories/{id}, POST /categories, api_backend, categories, database, expenses, web_frontend | backend/app/errors.py, backend/app/routers/categories.py, backend/app/schemas.py, backend/tests/integration/test_us012_categories.py, backend/tests/unit/test_categories.py +4 more | e7b102b | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 11673ebe777d |
| US-013 | EPIC-006 | Configure my default currency | US-013 | 3 | GET /me, PATCH /me/currency, api_backend, users, web_frontend | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-014 | EPIC-007 | Use the app on desktop and mobile browsers | US-014 | 4 | web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-007 | Use the app free of charge | US-015 | 4 | api_backend, web_frontend | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
<!-- sdlc:auto:end matrix -->
