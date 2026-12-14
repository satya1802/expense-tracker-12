# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-OVERVIEW · approved · source: architecture:summary

Overall system architecture for a free, lightweight consumer expense tracker: React SPA frontend, FastAPI backend, PostgreSQL database, SendGrid email, fully hosted on Google Cloud.

Approved v1 architecture. A React 19 responsive SPA handles registration, sign-in, and a filterable expense list with running totals. FastAPI 0.115 exposes per-user CRUD for expenses/categories plus currency settings and session-based auth. PostgreSQL 16 stores users, sessions, categories, and expenses with strict per-owner isolation. SendGrid sends transactional (password-reset/confirmation) emails. Deployment: SPA on Firebase Hosting, API as a Docker container on a Compute Engine VM, DB on Cloud SQL for PostgreSQL. Auth uses server-side sessions with an opaque Bearer token because the SPA and API are served from separate origins.

### ARCH-COMP-WEB · approved · source: architecture:component:web_frontend

React 19 SPA for registration, sign-in/out, expense CRUD, filtering, totals, category/currency management.

Component: Expense Tracker Web App (React 19). Responsive single-page app providing registration, sign-in/out, logging/editing/deleting expenses, filtering by date range and category, showing running totals, and managing categories and default currency. Stores the opaque session token client-side and sends it as an Authorization: Bearer header on every API call.

### ARCH-COMP-API · approved · source: architecture:component:api_backend

FastAPI backend handling auth and per-user CRUD for expenses/categories with strict ownership enforcement.

Component: Expense API (FastAPI 0.115). Authenticates users with email/password, issues and revokes opaque session tokens, and performs per-user CRUD for expenses and categories with date/category filters and summed totals, plus currency settings and account deletion. Enforces that every record belongs to the signed-in user.

### ARCH-COMP-DB · approved · source: architecture:component:database

PostgreSQL 16 relational store for users, sessions, categories, and expenses with per-owner isolation.

Component: Application Database (PostgreSQL 16). Stores users, sessions, categories, and expenses relationally with per-owner constraints, and performs date-range/category filtering and total summation.

### ARCH-COMP-EMAIL · approved · source: architecture:component:email_service

SendGrid handles transactional password-reset and account-confirmation emails.

Component: Transactional Email (SendGrid). Sends password-reset and account-confirmation emails so users who forget their password can regain access.

### ARCH-FLOW-REGISTER · approved · source: architecture:critical_path:register

New user registration seeds a private account with default currency and four default categories.

A new user registers with a valid, unused email and a compliant password. The backend hashes the password, creates the account with a default currency, and seeds four default categories (Food, Transport, Housing, Entertainment) private to that user.

### ARCH-FLOW-LOGIN · approved · source: architecture:critical_path:sign_in

Sign-in creates a server-side session and returns an opaque Bearer token used on all protected calls.

A registered user signs in. On valid credentials the backend creates a server-side session row with an expiry and returns an opaque token in the response body. The frontend stores it and sends it as a Bearer header on all protected calls.

### ARCH-FLOW-LIST · approved · source: architecture:critical_path:list_filter_expenses

Expense listing is scoped per-user with optional date-range/category filters and a computed running total.

A signed-in user loads their expense list, optionally filtered by inclusive date range and/or category. The backend scopes every query to the authenticated user, returns matching expenses, and computes the summed total in the user's currency.

### ARCH-FLOW-DELETE · approved · source: architecture:critical_path:delete_account

Account deletion removes all of a user's data and invalidates their sessions.

A signed-in user confirms account deletion. The backend removes the user's expenses, categories, currency setting, the user record, and all active sessions, so the credentials can no longer sign in.

### ARCH-DATA-MODEL · approved · source: architecture:entities

Five-entity relational schema: users, sessions, categories, expenses, and password_reset_tokens.

users: id, email, password_hash, default_currency, email_confirmed, created_at. sessions: token, user_id, created_at, expires_at. categories: id, user_id, name, created_at. expenses: id, user_id, category_id, amount, expense_date, note, created_at, updated_at. password_reset_tokens: token, user_id, expires_at, used.

### ARCH-API-DESIGN · approved · source: architecture:endpoints

Full REST API surface for auth, account/currency management, categories, and expenses.

POST /auth/register - create account, seed default categories, assign default currency, send confirmation email. POST /auth/login - authenticate, create server-side session, return opaque token. POST /auth/logout - revoke current session token. POST /auth/password-reset/request - send reset email via SendGrid without revealing account existence. POST /auth/password-reset/confirm - set new password via valid reset token. GET /me - return profile and default currency. PATCH /me/currency - change default currency (no conversion of stored amounts). DELETE /account - delete account and all associated data. GET /categories - list user's categories. POST /categories - add category (non-empty, non-duplicate name). PATCH /categories/{id} - rename owned category (valid, non-duplicate). GET /expenses - list filtered by optional start_date, end_date, category_id, with summed total. POST /expenses - log expense (amount required non-negative within currency decimals, date and category required, note optional). PATCH /expenses/{id} - edit owned expense (required fields cannot be cleared). DELETE /expenses/{id} - delete owned expense (UI handles confirmation).

### ARCH-DEPLOY-TOPOLOGY · approved · source: architecture:deployment_nodes

All components deployed on Google Cloud: Firebase Hosting, a Compute Engine VM running Docker, Cloud SQL, Secret Manager, and Artifact Registry, with SendGrid as external SaaS.

Web Frontend: Firebase Hosting, static React 19 build. Expense API: Compute Engine VM (Docker container), FastAPI 0.115 on Python 3.12 via Uvicorn. Application Database: Cloud SQL for PostgreSQL, PostgreSQL 16. Secrets: Secret Manager (managed). Container Images: Artifact Registry (Docker image store). Transactional Email: SendGrid (SaaS API).

### ARCH-TECH-FRONTEND · approved · source: architecture:technology_decision:frontend

React 19 chosen for the SPA over Vue and Svelte.

Frontend: React 19 (alternatives considered: Vue, Svelte). Drives the single interactive expense list with live filtering and running totals as a responsive SPA served from Firebase Hosting; reads the API base URL from VITE_API_BASE_URL and sends the opaque session token as a Bearer header.

### ARCH-TECH-BACKEND · approved · source: architecture:technology_decision:backend

FastAPI 0.115 chosen for the backend over Flask and Django REST Framework.

Backend: FastAPI 0.115 (alternatives considered: Flask, Django REST Framework). Implements the lean per-user CRUD and auth endpoints with Pydantic validation for amount/date/category rules and dependency-injected session resolution; small and cheap to run for a free product.

### ARCH-TECH-DB · approved · source: architecture:technology_decision:database

PostgreSQL 16 chosen over MySQL and SQLite.

Database: PostgreSQL 16 (alternatives considered: MySQL, SQLite). Stores users, sessions, categories, and expenses with per-owner foreign keys and unique constraints, and sums/filters expenses by date range and category efficiently.

### ARCH-TECH-CLOUD · approved · source: architecture:technology_decision:cloud

Google Cloud chosen over AWS and Azure for hosting all components.

Cloud: Google Cloud (alternatives considered: AWS, Azure). Hosts the SPA (Firebase Hosting), API (Compute Engine VM), and database (Cloud SQL) with pay-for-use scaling and managed backups, keeping a free consumer app cheap during quiet periods.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web_frontend | Expense Tracker Web App | React 19 | Responsive React SPA for registration, sign-in/out, logging/editing/deleting expenses, filtering by date range and category, showing running totals, managing categories and default currency. Stores the opaque session token and sends it as Authorization: Bearer on every API call. | api_backend |
| api_backend | Expense API | FastAPI 0.115 | FastAPI service that authenticates users with email/password, issues and revokes opaque session tokens, and performs per-user CRUD for expenses and categories with date/category filters and summed totals, plus currency settings and account deletion. Enforces that every record belongs to the signed-in user. | database, email_service |
| database | Application Database | PostgreSQL 16 | Stores users, sessions, categories, and expenses relationally with per-owner constraints, and performs date-range/category filtering and total summation. | — |
| email_service | Transactional Email | SendGrid | Sends password-reset and account-confirmation emails so users who forget their password can regain access. | — |

```mermaid
graph TD
  c_web_frontend["Expense Tracker Web App"]
  c_api_backend["Expense API"]
  c_database["Application Database"]
  c_email_service["Transactional Email"]
  c_web_frontend --> c_api_backend
  c_api_backend --> c_database
  c_api_backend --> c_email_service
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Register and seed default categories

A new user registers with a valid, unused email and a compliant password. The backend hashes the password, creates the account with a default currency, and seeds the four default categories (Food, Transport, Housing, Entertainment) private to that user.

- **Components:** web_frontend, api_backend, database, email_service
- **Modules:** auth_router, user_service, category_service, password_hasher, email_client
- **Key functions:** register(email, password), hash_password(password), seed_default_categories(user_id), send_confirmation_email(email)

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant A as API
  participant D as Database
  participant E as Email
  U->>F: Submit email and password
  F->>A: POST /auth/register
  A->>D: Check email not registered
  A->>A: Validate and hash password
  A->>D: Insert user with default currency
  A->>D: Seed default categories
  A->>E: Send confirmation email
  A-->>F: 201 Created with session token
  F->>F: Store token and go to expense list
```

### Sign in with opaque session token

A registered user signs in. On valid credentials the backend creates a server-side session row with an expiry and returns an opaque token in the response body. The frontend stores it and sends it as a Bearer header on all protected calls.

- **Components:** web_frontend, api_backend, database
- **Modules:** auth_router, session_service, password_hasher
- **Key functions:** login(email, password), verify_password(password, hash), create_session(user_id), generate_opaque_token()

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant A as API
  participant D as Database
  U->>F: Enter email and password
  F->>A: POST /auth/login
  A->>D: Look up user by email
  A->>A: Verify password hash
  A->>D: Create session row with expiry
  A-->>F: 200 OK with opaque token in body
  F->>F: Store token for Authorization header
```

### List and filter expenses with running total

A signed-in user loads their expense list, optionally filtered by inclusive date range and/or category. The backend scopes every query to the authenticated user, returns matching expenses, and computes the summed total in the user's currency.

- **Components:** web_frontend, api_backend, database
- **Modules:** auth_dependency, expense_router, expense_service
- **Key functions:** get_current_user(token), list_expenses(user_id, start_date, end_date, category_id), sum_total(user_id, filters)

```mermaid
sequenceDiagram
  participant F as Frontend
  participant A as API
  participant D as Database
  F->>A: GET /expenses with filters and Bearer token
  A->>D: Validate session and resolve user
  A->>D: Select expenses for user with filters
  A->>D: Sum amount for same filters
  A-->>F: 200 OK with expenses and total
  F->>F: Render list and running total
```

### Delete account and all data

A signed-in user confirms account deletion. The backend removes the user's expenses, categories, currency setting, the user record, and all active sessions, so the credentials can no longer sign in.

- **Components:** web_frontend, api_backend, database
- **Modules:** auth_dependency, user_router, user_service, session_service
- **Key functions:** get_current_user(token), delete_account(user_id), revoke_all_sessions(user_id)

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant A as API
  participant D as Database
  U->>F: Confirm delete account
  F->>A: DELETE /account with Bearer token
  A->>D: Validate session and resolve user
  A->>D: Delete expenses and categories for user
  A->>D: Delete sessions and user record
  A-->>F: 204 No Content
  F->>F: Clear token and return to sign-in
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web Frontend | Firebase Hosting | Static React 19 build | CDN-managed, scales to zero cost at idle | dev |
| Expense API | Compute Engine VM (Docker container) | FastAPI 0.115 on Python 3.12 via Uvicorn | Single small VM for MVP, start/stop to minimise cost | dev |
| Application Database | Cloud SQL for PostgreSQL | PostgreSQL 16 | Smallest instance with automated backups | dev |
| Secrets | Secret Manager | Managed | n/a | dev |
| Container Images | Artifact Registry | Docker image store | n/a | dev |
| Transactional Email | SendGrid | SaaS API | Provider-managed | dev |

| Source | Target | Protocol |
|---|---|---|
| Web Frontend | Expense API | HTTPS |
| Expense API | Application Database | Cloud SQL connector over TLS |
| Expense API | Secrets | HTTPS |
| Expense API | Transactional Email | HTTPS |
| Expense API | Container Images | HTTPS (image pull) |

```mermaid
graph LR
  n_Web_Frontend["Web Frontend<br/>Firebase Hosting"]
  n_Expense_API["Expense API<br/>Compute Engine VM (Docker container)"]
  n_Application_Database["Application Database<br/>Cloud SQL for PostgreSQL"]
  n_Secrets["Secrets<br/>Secret Manager"]
  n_Container_Images["Container Images<br/>Artifact Registry"]
  n_Transactional_Email["Transactional Email<br/>SendGrid"]
  n_Web_Frontend -->|"HTTPS"| n_Expense_API
  n_Expense_API -->|"Cloud SQL connector over TLS"| n_Application_Database
  n_Expense_API -->|"HTTPS"| n_Secrets
  n_Expense_API -->|"HTTPS"| n_Transactional_Email
  n_Expense_API -->|"HTTPS (image pull)"| n_Container_Images
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | Google Cloud | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
