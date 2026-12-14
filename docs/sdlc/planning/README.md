# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Each user has a private account accessed by email and password; sees only their own data, and can end their session or delete their account and data.

Standard consumer data-privacy practices apply; no social login or multi-factor authentication in this version, and no financial-services regulation applies as the app stores records only.

**Related:** US-001, US-002, US-003, US-004

### EPIC-002 · approved · source: planning:EPIC-002

Users manually log each expense with an amount, date, category, and an optional note.

Entry is manual only -- no receipt photos, no CSV import, and no bank-connection import in this version. Amounts are recorded in the user's single configured currency with no exchange-rate conversion.

**Related:** US-005

### EPIC-003 · approved · source: planning:EPIC-003

Users view their expenses as a list and can filter it by date range and by category, with a running total of the filtered expenses.

Spending is shown as a list with totals only; no visual charts or graphical breakdowns are included in this version.

**Related:** US-006, US-007, US-008

### EPIC-004 · approved · source: planning:EPIC-004

Standard CRUD: users can edit and delete the expense entries they created, and only those.

**Related:** US-009, US-010

### EPIC-005 · approved · source: planning:EPIC-005

The app ships with default common expense categories; users can add their own categories and edit existing ones.

Categories are private to each user.

**Related:** US-011, US-012

### EPIC-006 · approved · source: planning:EPIC-006

Each user has a single currency with a configurable default; all amounts and totals are shown in that currency.

There is no multi-currency support and no exchange-rate conversion in this version.

**Related:** US-013

### EPIC-007 · approved · source: planning:EPIC-007

The product is delivered as a responsive web application usable on desktop and mobile browsers, with no native iOS/Android app.

It is free to use with no billing, subscription, or payment processing; expenses are records only and do not represent real money movement.

**Related:** US-014, US-015
<!-- sdlc:auto:end narrative -->
