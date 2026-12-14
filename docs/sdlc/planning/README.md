# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers private account creation, sign-in/sign-out, data isolation between users, and account deletion. Each user has a single private account with email/password access; no social login or MFA in this version.

Each user has a private account accessed by email and password. A user sees only their own data, and can end their session or delete their account and data. Standard consumer data-privacy practices apply; no social login or multi-factor authentication in this version, and no financial-services regulation applies as the app stores records only.

**Related:** US-001, US-002, US-003, US-004

### EPIC-002 · approved · source: planning:EPIC-002

Covers manual expense logging with amount, date, category, and optional note. Entry is manual only -- no receipt photos, CSV import, or bank-connection import in this version.

Users manually log each expense with an amount, date, category, and an optional note. Amounts are recorded in the user's single configured currency with no exchange-rate conversion.

**Related:** US-005

### EPIC-003 · approved · source: planning:EPIC-003

Covers viewing the expense list, filtering by date range and category, and a running total of filtered expenses. Spending is shown as a list with totals only -- no charts or graphical breakdowns in this version.

Users view their expenses as a list and can filter it by date range and by category, with a running total of the filtered expenses.

**Related:** US-006, US-007, US-008

### EPIC-004 · approved · source: planning:EPIC-004

Standard CRUD for expenses: users can edit and delete only the expense entries they created.

Standard CRUD: users can edit and delete the expense entries they created, and only those.

**Related:** US-009, US-010

### EPIC-005 · approved · source: planning:EPIC-005

Covers default expense categories shipped with the app and the ability for users to add or edit their own categories. Categories are private to each user.

The app ships with a default set of common expense categories (Food, Transport, Housing, Entertainment). Users can add their own categories and edit existing ones. Categories are private to each user.

**Related:** US-011, US-012

### EPIC-006 · approved · source: planning:EPIC-006

Covers a single configurable default currency per user, applied to all displayed amounts and totals, with no multi-currency support or exchange-rate conversion.

Each user has a single currency with a configurable default. All amounts and totals are shown in that currency. There is no multi-currency support and no exchange-rate conversion in this version.

**Related:** US-013

### EPIC-007 · approved · source: planning:EPIC-007

Covers delivery as a responsive web app usable on desktop and mobile browsers, free of charge with no billing or payment processing.

The product is delivered as a responsive web application usable on desktop and mobile browsers, with no native iOS/Android app. It is free to use with no billing, subscription, or payment processing; expenses are records only and do not represent real money movement.

**Related:** US-014, US-015

### SPRINT-1 · approved · source: plan:Sprint 1

First sprint of the version-1 plan, capacity 20 points, focused on standing up account registration, sign-in/out, and default categories.

Goal: Stand up account registration, sign-in/out, and default categories so every later feature has a real signed-in user to attach to. Capacity: 20 points. The plan input does not specify which backlog items are assigned to this sprint.

### SPRINT-2 · approved · source: plan:Sprint 2

Second sprint of the version-1 plan, capacity 20 points, focused on letting a signed-in user log expenses, view their list, and manage personal categories.

Goal: Let a signed-in user log expenses, view their list, and manage personal categories. Capacity: 20 points. The plan input does not specify which backlog items are assigned to this sprint.

### SPRINT-3 · approved · source: plan:Sprint 3

Third sprint of the version-1 plan, capacity 20 points, focused on filtering, running totals, expense edit/delete, and configurable default currency.

Goal: Add filtering, running totals, edit/delete of expenses, and the configurable default currency. Capacity: 20 points. The plan input does not specify which backlog items are assigned to this sprint.

### SPRINT-4 · approved · source: plan:Sprint 4

Fourth sprint of the version-1 plan, capacity 20 points, focused on hardening data isolation, account deletion, responsive layout, and confirming no billing flow exists.

Goal: Harden data isolation, support account deletion, confirm responsive layout, and verify the app has no billing flow. Capacity: 20 points. The plan input does not specify which backlog items are assigned to this sprint.
<!-- sdlc:auto:end narrative -->
