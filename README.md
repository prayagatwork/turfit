# Turf

Startup-grade amateur sports event platform scaffold built from `task.md`.

## Workspace

- `apps/web`: Next.js consumer and dashboard app
- `apps/api`: NestJS API
- `apps/worker`: BullMQ worker and reminder processors
- `packages/domain`: shared domain types, constants, and seed data contracts
- `prisma`: shared data model

## Local development

1. Install local dependencies without Docker:
   `brew install render postgresql@16 redis`
2. Start local services:
   `brew services start postgresql@16`
   `brew services start redis`
3. Create the database:
   `createdb turf`
4. Copy `.env.example` to `.env` or use the included local `.env`.
5. Install dependencies with `npm install`.
6. Push the Prisma schema with `npm run prisma:push`.
7. Seed the sports catalog with `npm run prisma:seed`.
8. Start the apps with `npm run dev:api`, `npm run dev:web`, and optionally `npm run dev:worker`.

## Email notifications

- payment approval emails are sent from the API when a host marks a payment as paid
- configure `SMTP_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_SECURE`
- if SMTP is missing, the API still records the notification in the database but skips delivery

## Current implementation scope

- live event creation backed by Prisma
- public discovery and event detail pages backed by the API
- public join flow that creates player identities and registrations
- host analytics and real event inventory views
- host auth with email/password session cookies for protected host pages
- worker scaffolding for reminders and waitlist promotions

## Hosting notes

- deploy `apps/web` and `apps/api` as separate services
- point `NEXT_PUBLIC_API_URL` and `API_URL` at the hosted API base URL
- set `SESSION_SECRET` on the web service for signed login cookies
- use managed PostgreSQL and Redis in production
- object storage and auth are still abstraction-ready rather than fully integrated

## Render

- the repo includes [render.yaml](/Users/prayagthaker/Desktop/turf/render.yaml) for a Blueprint-based deployment
- the API binds to `PORT` and `0.0.0.0`, which is required for managed Node web services
- the web service can call the API internally through `API_HOSTPORT`
- set `API_URL`, `NEXT_PUBLIC_API_URL`, and `NEXT_PUBLIC_APP_URL` to the final public Render URLs during Blueprint creation
- also set the SMTP env vars on the API service if you want real payment confirmation emails
- keep the database and key-value service in the same region as the API and worker

The repo is structured so the next implementation step is wiring Prisma queries into the controllers and replacing mock web data with API calls.
