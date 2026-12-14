<!-- sdlc:auto:start adr -->
# ADR-0004: Use Google Cloud for Cloud

Status: Accepted  
Date: 2026-12-14

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- Google Cloud
- AWS
- Azure

## Decision Outcome

Chosen option: Google Cloud, because Hosts the SPA (Firebase Hosting), API (Compute Engine VM), and database (Cloud SQL) with pay-for-use scaling and managed backups, keeping a free consumer app cheap during quiet periods.

## Consequences

A single VM is a manual scaling unit; sufficient for MVP load and can be resized later.
<!-- sdlc:auto:end adr -->