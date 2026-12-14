# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to Firebase Hosting. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web Frontend | Firebase Hosting | Static React 19 build | CDN-managed, scales to zero cost at idle | dev |
| Expense API | Compute Engine VM (Docker container) | FastAPI 0.115 on Python 3.12 via Uvicorn | Single small VM for MVP, start/stop to minimise cost | dev |
| Application Database | Cloud SQL for PostgreSQL | PostgreSQL 16 | Smallest instance with automated backups | dev |
| Secrets | Secret Manager | Managed | n/a | dev |
| Container Images | Artifact Registry | Docker image store | n/a | dev |
| Transactional Email | SendGrid | SaaS API | Provider-managed | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://p8388919d96fd.web.app

**Backend URL:** https://34-48-232-113.sslip.io/apps/8388919d96fd/

**Database:** PostgreSQL · app

**Version:** 2daf73538f57

**Commit:** `2daf735`

**Finished:** 2026-12-14
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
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
<!-- sdlc:auto:end topology -->
