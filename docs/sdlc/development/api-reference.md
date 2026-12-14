# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/auth.py:205` | — |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:22` | — |
| GET | /auth/me | me | `backend/app/auth.py:220` | — |
| GET | /categories | list_categories | `backend/app/routers/categories.py:58` | — |
| POST | /categories | create_category | `backend/app/routers/categories.py:75` | — |
| PATCH | /categories/{category_id} | rename_category | `backend/app/routers/categories.py:106` | — |
| GET | /expenses | list_expenses | `backend/app/routers/expenses.py:179` | — |
| POST | /expenses | create_expense | `backend/app/routers/expenses.py:116` | — |
| GET | /health | health | `backend/app/main.py:98` | Liveness probe, and the only route here that is not a stub. |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /account
- DELETE /expenses/{id}
- GET /me
- PATCH /categories/{id}
- PATCH /expenses/{id}
- PATCH /me/currency
- POST /auth/password-reset/confirm
- POST /auth/password-reset/request
- POST /auth/register

**Code only:**

- GET /auth/me
- PATCH /categories/{category_id}
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `11673eb`
<!-- sdlc:auto:end source -->
