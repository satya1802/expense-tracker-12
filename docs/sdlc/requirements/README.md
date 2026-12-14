# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH · approved · source: requirements:technology_stack

Product owner approved an exact technology stack: FastAPI backend, PostgreSQL 16 database, React 19 frontend, hosted on Google Cloud.

- Backend: FastAPI 0.115 -- lean, fast framework for the app's modest CRUD needs (auth, expenses, categories with totals and filters); platform default.
- Cloud: Google Cloud -- pay-for-what-you-use hosting for app, PostgreSQL database, and email integration in one place; supports scale-to-near-zero.
- Database: PostgreSQL 16 -- stores strictly per-user structured records (accounts, expenses, categories), enforces ownership, supports fast filtering/summing; platform default.
- Frontend: React 19 -- handles the live, form-driven filterable expense list with running totals well; platform default for web apps.
Design must use exactly these; no substitutions.

### REQ-SVC · approved · source: requirements:services

One external service approved: SendGrid for transactional email supporting password reset and account confirmation.

- Email: SendGrid (SaaS), env var SENDGRID_API_KEY. Rationale: users sign in with email/password, so reliable delivery of password-reset and account-confirmation emails is needed without running a mail server.
API keys required by the app: SENDGRID_API_KEY.

### REQ-SCOPE · approved · source: requirements:scope

Delivery scope is lightweight: private per-user expense tracking with list, filters, totals, categories, and currency setting. Several common expense-app features are explicitly excluded.

In scope: private email/password account; log expense with amount/date/category/optional note; expense list; edit/delete entries; filter by date range and category; running total of filtered expenses; default categories (Food, Transport, Housing, Entertainment); add/edit personal categories; configurable default currency per user; strict per-user data isolation; single currency per user with no exchange-rate conversion; responsive web app (no native app); free with no billing.
Out of scope -- not to be designed or built: budgets and spending alerts; income tracking / net balance; bank account connections / automatic import; receipt photo attachments; visual charts and graphical spending breakdowns.

### REQ-FUNC-SIGNIN · approved · source: requirements:functional:sign-in_and_accounts

Users can register, sign in/out, and delete their account and all associated data, with validation and confirmation safeguards.

- Register: create private account with email/password; email must be valid and unregistered, password must meet stated requirements; otherwise clear validation message.
- Sign in/out: sign in with email/password leads to expense list; sign-out ends session, requiring re-sign-in for further data access.
- Delete account and data: signed-in user can delete account after confirming, removing expenses, categories, and currency setting and ending any active session; without confirmation nothing is removed.

**Related:** NFR-002, NFR-003, NFR-004, NFR-005

### REQ-FUNC-LOGGING · approved · source: requirements:functional:logging_expenses

Users can record a new expense with amount, date, category, and an optional note, with validation on required fields and amount format.

- Log a new expense: saved to the user's account and appears in their list. Amount, date, and category are required; amount must be a valid non-negative number within the currency's allowed decimal places; missing/invalid values rejected with a validation message.

### REQ-FUNC-LIST · approved · source: requirements:functional:expense_list_and_totals

Users view their own expenses in a list, filter by date range and/or category, and see a running total that recalculates with filters.

- View expense list: shows amount, date, category, note if present; empty-state message when no expenses logged.
- Filter by date and category: inclusive start/end date and/or specific category; clearing filters restores full list; no-match shows empty-result message and zero total.
- Running total: total of currently shown expenses displayed in user's currency, recalculating automatically on filter change.

**Related:** NFR-001

### REQ-FUNC-EDIT · approved · source: requirements:functional:editing_expenses

Users can edit or delete expenses they own, with validation on edits and confirmation on deletes.

- Edit an expense: change amount, date, category, or note; list and running total update; clearing a required field is rejected with validation message; cancelling leaves expense unchanged.
- Delete an expense: removal after confirmation updates list and running total; without confirmation the expense is kept.

### REQ-FUNC-CATEGORIES · approved · source: requirements:functional:expense_categories

Every account starts with default categories and users can add or rename personal categories, which are private per user.

- Default categories: Food, Transport, Housing, Entertainment available immediately on account creation; belong to the user, not shared.
- Add and edit categories: non-empty, non-duplicate names; renaming updates assigned expenses; blank or duplicate names rejected with validation message.

### REQ-FUNC-SETTINGS · approved · source: requirements:functional:settings

Each user has a single configurable default currency; changing it affects display only, not stored amounts.

- Set default currency: assigned at sign-up, changeable in settings so amounts/totals display in that currency; changing currency does not alter previously stored amounts and applies no exchange-rate conversion.

### REQ-FUNC-PLATFORM · approved · source: requirements:functional:platform_and_access

The app is a responsive, free web application with no native app and no billing/payment features.

- Responsive web app: works in desktop and mobile browsers, adapting layout while keeping core actions available; no native iOS/Android app.
- Free to use: registering, logging expenses, and managing the account never request payment details or involve billing/subscription; recorded amounts are records only, never trigger real money movement.

### NFR-001 · approved · source: requirements:NFR-001

[privacy] Each user sees only their own data.

A signed-in user can only view and access expenses and categories belonging to their own account; any request for another account's expense or category is denied and never returned, so one user's spending data is never visible to another.

**Related:** REQ-FUNC-LIST

### NFR-002 · approved · source: requirements:NFR-002

[security] Passwords stored hashed only.

User passwords are stored only in hashed form and never in plain text, so account credentials cannot be read from stored data.

**Related:** REQ-FUNC-SIGNIN

### NFR-003 · approved · source: requirements:NFR-003

[security] Sessions expire and end on sign-out or deletion.

A signed-in session ends on sign-out, ends on account deletion, and expires after the configured idle session lifetime, after which the user must sign in again before any protected action.

**Related:** REQ-FUNC-SIGNIN

### NFR-004 · approved · source: requirements:NFR-004

[privacy] Authentication messages reveal nothing extra.

Registering with an already-registered email tells the user the email is in use without revealing other account details; a failed sign-in shows a generic invalid-credentials message without indicating whether the email or password was wrong.

**Related:** REQ-FUNC-SIGNIN

### NFR-005 · approved · source: requirements:NFR-005

[privacy] User can delete all personal data.

Following standard consumer data-privacy practices, a user can permanently delete their account along with all expenses, categories, and currency setting; after deletion those credentials can no longer sign in.

**Related:** REQ-FUNC-SIGNIN

### NFR-006 · approved · source: requirements:NFR-006

[compatibility] Usable on desktop and mobile browsers.

The app works in both desktop and mobile web browsers, with the expense list, filters, forms, and settings adapting responsively to smaller screens while keeping all core actions usable; no native mobile app.

**Related:** REQ-FUNC-PLATFORM

### NFR-007 · approved · source: requirements:NFR-007

[security] (accepted risk) No multi-factor or social login in this version.

This version intentionally supports only email-and-password sign-in, with no multi-factor authentication and no social login included. Accepted as a known risk.

**Related:** REQ-FUNC-SIGNIN
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-14

**Capabilities in scope:** Private user account with email and password sign-in, Log an expense with amount, date, category, and optional note, Expense list showing all of a user's entries, Edit an expense entry, Delete an expense entry, Filter the list by date range and category, Running total of filtered expenses, Default expense categories (Food, Transport, Housing, Entertainment), Add and edit personal categories, Configurable default currency per user, Each user sees only their own expenses, Single currency per user with no exchange-rate conversion, Responsive web app for desktop and mobile browsers, no native app, Free to use with no billing or payment processing

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | FastAPI | The server's job here is modest and well-defined: authenticate a user, and create/read/update/delete their own expenses and categories with totals and date/category filters. FastAPI is a lean, fast way to build exactly these data endpoints, keeps the app small and cheap to run for a free consumer product, and is the platform default. |
| cloud | Google Cloud | A free, general-consumer web app needs reliable, pay-for-what-you-use hosting for the web app and the PostgreSQL database, with managed backups and the ability to scale down to near-nothing during quiet periods. Google Cloud provides this and is the platform target for your project, so the app, database, and any email integration all live in one place. |
| database | PostgreSQL | Every feature is structured records that must be kept strictly per user: accounts, expenses (amount, date, category, note), and custom categories, queried by date range and category with summed totals. PostgreSQL stores this reliably, enforces that each expense belongs to one owner, and sums and filters quickly — and it is the platform default. |
| frontend | React | Your product is a responsive web app that people use on both desktop and phone browsers, centred on one interactive screen: a filterable expense list with running totals that updates as users add, edit, delete, and filter entries. React handles exactly this kind of live, form-driven list well, and it is the platform default for web apps here. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account & Authentication

Each user has a private account accessed by email and password. A user sees only their own data, and can end their session or delete their account and data. Standard consumer data-privacy practices apply; no social login or multi-factor authentication in this version, and no financial-services regulation applies as the app stores records only.

### US-001: Register a private account with email and password

**Priority:** critical

> As a new individual user, I want to create a private account using my email address and a password, so that I can securely log and keep my personal expenses private to me.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the registration screen | I enter a valid, not-yet-registered email and a password that meets the stated requirements and submit | my account is created, my password is stored only in hashed form (never in plain text), and I am signed in or directed to sign in |
| AC-002 | I am on the registration screen | I enter an email that is already registered | the account is not created and I am told the email is already in use without revealing other account details |
| AC-003 | I am on the registration screen | I enter an invalid email format or a password that does not meet the stated requirements | the account is not created and I see a clear validation message explaining what to correct |

### US-002: Sign in and sign out

**Priority:** critical

> As a registered user, I want to sign in with my email and password and sign out when finished, so that only I can access my expenses on my device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I enter my correct email and password | I am signed in and taken to my expense list |
| AC-005 | I am on the sign-in screen | I enter an incorrect email or password | I am not signed in and I see a generic message that the credentials are invalid without indicating which field was wrong |
| AC-006 | I am signed in | I sign out | my session ends and I must sign in again to view any of my data |
| AC-007 | I am signed in and leave the app idle beyond the configured session lifetime | I next attempt a protected action | my session has expired and I am required to sign in again |

### US-003: See only my own expenses

**Priority:** critical

> As a signed-in user, I want to access only the expenses and categories belonging to my own account, so that my spending data stays private and is never visible to other users.

| ID | Given | When | Then |
|---|---|---|---|
| AC-008 | two separate users each have their own expenses | I am signed in as one user and view any list, total, or individual expense | I see only records created under my own account and never another user's data |
| AC-009 | I am signed in | I request an expense or category record that belongs to a different account | the request is denied and the record is not returned |

### US-004: Delete my account and data

**Priority:** medium

> As a signed-in user, I want to delete my account along with all my expenses and categories, so that I can remove my personal data from the app when I no longer want to use it.

| ID | Given | When | Then |
|---|---|---|---|
| AC-010 | I am signed in | I request account deletion and confirm the action | my account, expenses, categories, and currency setting are deleted and any active session ends |
| AC-011 | I have deleted my account | I attempt to sign in with the deleted account's credentials | sign-in fails because the account no longer exists |
| AC-012 | I start the account deletion flow | I do not confirm the deletion | no data is removed and my account remains active |

## EPIC-002: Logging Expenses

Users manually log each expense with an amount, date, category, and an optional note. Entry is manual only — no receipt photos, no CSV import, and no bank-connection import in this version. Amounts are recorded in the user's single configured currency with no exchange-rate conversion.

### US-005: Log a new expense

**Priority:** critical

> As a signed-in user, I want to record a new expense with an amount, date, category, and an optional note, so that I can keep track of what I have spent.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | I am signed in and on the add-expense form | I enter a positive amount, a date, select a category, optionally add a note, and save | the expense is saved to my account and appears in my expense list |
| AC-014 | I am on the add-expense form | I leave the note blank and save an otherwise complete expense | the expense is saved with no note because the note is optional |
| AC-015 | I am on the add-expense form | I try to save without an amount, without a date, or without a category | the expense is not saved and I see a validation message identifying the missing required field |
| AC-016 | I am on the add-expense form | I enter an amount that is not a valid non-negative number or that has more decimal places than the currency allows | the expense is not saved and I see a validation message |
| AC-017 | I save a new expense | no currency is chosen on the form | the amount is recorded in my configured default currency with no exchange-rate conversion applied |

## EPIC-003: Viewing, Filtering & Totals

Users view their expenses as a list and can filter it by date range and by category, with a running total of the filtered expenses. Spending is shown as a list with totals only; no visual charts or graphical breakdowns are included in this version.

### US-006: View my expenses in a list

**Priority:** high

> As a signed-in user, I want to see my logged expenses in a list showing amount, date, category, and note, so that I can review what I have spent.

| ID | Given | When | Then |
|---|---|---|---|
| AC-018 | I am signed in and have logged expenses | I open the expense list | I see my own expenses each showing amount, date, category, and note if present |
| AC-019 | I am signed in and have logged no expenses | I open the expense list | I see an empty-state message inviting me to add my first expense |

### US-007: Filter expenses by date range and category

**Priority:** high

> As a signed-in user, I want to filter my expense list by a date range and/or by category, so that I can focus on a particular period or type of spending.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | I have expenses across multiple dates | I apply a start and end date filter | only my expenses with a date within that inclusive range are shown |
| AC-021 | I have expenses in multiple categories | I filter by a specific category | only my expenses in that category are shown |
| AC-022 | I have applied date and/or category filters | I clear the filters | the full unfiltered list of my expenses is shown again |
| AC-023 | I apply a filter combination | no expenses match the filter | I see an empty result message and a total of zero in my currency |

### US-008: See a running total of filtered expenses

**Priority:** high

> As a signed-in user, I want to see the total amount of the expenses currently shown, so that I understand how much I have spent in the selected period or category.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | I am viewing my expense list | expenses are displayed | a running total of the displayed expenses is shown in my configured currency |
| AC-025 | I change the date range or category filter | the displayed list updates | the running total recalculates to reflect only the currently displayed expenses |

## EPIC-004: Editing & Deleting Expenses

Standard CRUD: users can edit and delete the expense entries they created, and only those.

### US-009: Edit an expense

**Priority:** high

> As a signed-in user, I want to edit an expense I previously logged, so that I can correct mistakes or update details.

| ID | Given | When | Then |
|---|---|---|---|
| AC-026 | I own an existing expense | I change its amount, date, category, or note to valid values and save | the expense is updated and the list and running total reflect the changes |
| AC-027 | I am editing an expense | I clear a required field such as amount, date, or category and try to save | the change is rejected and I see a validation message |
| AC-028 | I am editing an expense | I cancel without saving | the expense remains unchanged |

### US-010: Delete an expense

**Priority:** high

> As a signed-in user, I want to delete an expense I previously logged, so that I can remove entries I no longer want to keep.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | I own an existing expense | I delete it and confirm | the expense is removed from my list and the running total updates accordingly |
| AC-030 | I start to delete an expense | I do not confirm the deletion | the expense is retained |

## EPIC-005: Expense Categories

The app ships with a default set of common expense categories (Food, Transport, Housing, Entertainment). Users can add their own categories and edit existing ones. Categories are private to each user.

### US-011: Start with default categories

**Priority:** medium

> As a new signed-in user, I want to have a set of common default categories available immediately, so that I can categorize expenses without setting everything up first.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | my account has just been created | I go to log an expense or view my categories | the default categories Food, Transport, Housing, and Entertainment are available to me |
| AC-032 | I have default categories | I view my category list | these categories belong to my account and are not shared with other users |

### US-012: Add and edit personal categories

**Priority:** medium

> As a signed-in user, I want to add new categories and rename existing ones, so that my categories match how I think about my spending.

| ID | Given | When | Then |
|---|---|---|---|
| AC-033 | I am managing my categories | I add a new category with a non-empty name that is not a duplicate of one of my existing categories | the category is saved and becomes available when logging or editing expenses |
| AC-034 | I am managing my categories | I rename an existing category to a valid non-duplicate name | the category is updated and expenses assigned to it reflect the new name |
| AC-035 | I am adding or renaming a category | I use a blank name or a name that duplicates one of my existing categories | the change is rejected and I see a validation message |

## EPIC-006: Currency Setting

Each user has a single currency with a configurable default. All amounts and totals are shown in that currency. There is no multi-currency support and no exchange-rate conversion in this version.

### US-013: Configure my default currency

**Priority:** medium

> As a signed-in user, I want to set and change my single default currency, so that my amounts and totals display in the currency I use.

| ID | Given | When | Then |
|---|---|---|---|
| AC-036 | I am a new user who has not chosen a currency | my account is set up | a default currency is assigned and used for my amounts and totals until I change it |
| AC-037 | I am in my settings | I change my default currency and save | my chosen currency is applied to how my expense amounts and running totals are displayed |
| AC-038 | I change my currency | I view previously logged expenses | the stored numeric amounts are unchanged and no exchange-rate conversion is applied, because only a single currency per user is supported |

## EPIC-007: Platform & Access

The product is delivered as a responsive web application usable on desktop and mobile browsers, with no native iOS/Android app. It is free to use with no billing, subscription, or payment processing; expenses are records only and do not represent real money movement.

### US-014: Use the app on desktop and mobile browsers

**Priority:** medium

> As a user, I want the app to work in a browser on both desktop and mobile, so that I can log and review expenses from whatever device I have.

| ID | Given | When | Then |
|---|---|---|---|
| AC-039 | I open the app in a desktop browser | I navigate the expense list, filters, forms, and settings | the layout is usable and all core actions are available |
| AC-040 | I open the app in a mobile browser | I navigate the same screens | the layout adapts responsively to the smaller screen and all core actions remain usable |

### US-015: Use the app free of charge

**Priority:** low

> As a user, I want to use the app without any payment, subscription, or billing, so that I can track my expenses at no cost.

| ID | Given | When | Then |
|---|---|---|---|
| AC-041 | I use any feature of the app | I register, log expenses, or manage my account | I am never asked for payment details and no billing or subscription step occurs |
| AC-042 | I record an expense amount | I save it | it is stored only as a record and does not trigger any real money movement or payment processing |
<!-- sdlc:auto:end epics -->
