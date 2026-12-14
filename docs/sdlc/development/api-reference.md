# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/auth.py:205` | — |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:22` | — |
| GET | /auth/me | me | `backend/app/auth.py:220` | — |
| GET | /categories | list_categories | `backend/app/routers/categories.py:23` | — |
| GET | /health | health | `backend/app/main.py:95` | Liveness probe, and the only route here that is not a stub. |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /account
- DELETE /expenses/{id}
- GET /expenses
- GET /me
- PATCH /categories/{id}
- PATCH /expenses/{id}
- PATCH /me/currency
- POST /auth/password-reset/confirm
- POST /auth/password-reset/request
- POST /auth/register
- POST /categories
- POST /expenses

**Code only:**

- GET /auth/me
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `6080168`
<!-- sdlc:auto:end source -->
