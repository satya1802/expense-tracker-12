<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-14

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Stores users, sessions, categories, and expenses with per-owner foreign keys and unique constraints, and sums/filters expenses by date range and category efficiently.

## Consequences

Needs a managed instance (Cloud SQL); negligible cost at the smallest tier and worth it for reliable backups and constraints.
<!-- sdlc:auto:end adr -->