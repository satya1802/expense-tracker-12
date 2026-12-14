# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

Stand up account registration, sign-in/out, and default categories so every later feature has a real signed-in user to attach to.

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Register a private account with email and password | 8 | backend-agent | — |
| ↳ US-001-T1 | Task | Add users table migration | — | backend-agent | — |
| ↳ US-001-T2 | Task | Implement POST /auth/register endpoint | — | backend-agent | — |
| ↳ US-001-T3 | Task | Build registration form UI | — | frontend-agent | — |
| US-002 | Story | Sign in and sign out | 8 | backend-agent | US-001 |
| ↳ US-002-T1 | Task | Implement POST /auth/login and POST /auth/logout endpoints | — | backend-agent | — |
| ↳ US-002-T2 | Task | Add session idle-expiry enforcement | — | backend-agent | — |
| ↳ US-002-T3 | Task | Build sign-in and sign-out UI flows | — | frontend-agent | — |
| US-011 | Story | Start with default categories | 3 | backend-agent | US-001 |

## Sprint 2: Sprint 2

Let a signed-in user log expenses, view their list, and manage personal categories.

Capacity: 20 points · Committed: 18

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-005 | Story | Log a new expense | 8 | backend-agent | US-001, US-002, US-011 |
| ↳ US-005-T1 | Task | Add expenses table migration | — | backend-agent | — |
| ↳ US-005-T2 | Task | Implement POST /expenses endpoint | — | backend-agent | — |
| ↳ US-005-T3 | Task | Build add-expense form UI | — | frontend-agent | — |
| US-006 | Story | View my expenses in a list | 5 | frontend-agent | US-005 |
| US-012 | Story | Add and edit personal categories | 5 | backend-agent | US-011 |

## Sprint 3: Sprint 3

Add filtering, running totals, edit/delete of expenses, and the configurable default currency.

Capacity: 20 points · Committed: 19

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-007 | Story | Filter expenses by date range and category | 5 | backend-agent | US-006 |
| US-008 | Story | See a running total of filtered expenses | 3 | frontend-agent | US-006, US-007 |
| US-009 | Story | Edit an expense | 5 | backend-agent | US-005 |
| US-010 | Story | Delete an expense | 3 | backend-agent | US-005 |
| US-013 | Story | Configure my default currency | 3 | backend-agent | US-001 |

## Sprint 4: Sprint 4

Harden data isolation, support account deletion, confirm responsive layout, and verify the app has no billing flow.

Capacity: 20 points · Committed: 12

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-003 | Story | See only my own expenses | 3 | security-agent | US-002, US-005, US-012 |
| US-004 | Story | Delete my account and data | 5 | backend-agent | US-001, US-002 |
| US-014 | Story | Use the app on desktop and mobile browsers | 3 | frontend-agent | US-006 |
| US-015 | Story | Use the app free of charge | 1 | qa-agent | US-001 |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
