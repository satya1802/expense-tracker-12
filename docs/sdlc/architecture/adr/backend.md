<!-- sdlc:auto:start adr -->
# ADR-0002: Use FastAPI 0.115 for Backend

Status: Accepted  
Date: 2026-12-14

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- FastAPI 0.115
- Flask
- Django REST Framework

## Decision Outcome

Chosen option: FastAPI 0.115, because Implements the lean per-user CRUD and auth endpoints with Pydantic validation for amount/date/category rules and dependency-injected session resolution; small and cheap to run for a free product.

## Consequences

Session verification is a per-request DB lookup, acceptable at this scale and simpler than stateless JWT for revocation on logout/deletion.
<!-- sdlc:auto:end adr -->