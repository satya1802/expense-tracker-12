<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-14

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Drives the single interactive expense list with live filtering and running totals as a responsive SPA served from Firebase Hosting; reads the API base URL from VITE_API_BASE_URL and sends the opaque session token as a Bearer header.

## Consequences

A SPA needs client-side routing and token storage, handled with react-router-dom and in-memory/localStorage token handling.
<!-- sdlc:auto:end adr -->