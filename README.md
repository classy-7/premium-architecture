# Orbit — API Observability

A full-stack, production-grade SaaS platform for monitoring APIs: uptime monitors, a real-time
event ingestion pipeline, latency percentiles, incidents, subscriptions and an admin console —
wrapped in a cinematic 3D marketing site.

![Stack](https://img.shields.io/badge/React_18-Vite_5-8b7cf6) ![API](https://img.shields.io/badge/Node_22-Express_4-22d3ee) ![DB](https://img.shields.io/badge/Prisma-SQLite/PostgreSQL-7561e8)

## Features

**Product**
- Uptime & latency monitors (60s–1h intervals, expected-status assertions)
- Real HTTP checks from the API server with automatic incident open/resolve
- Event ingestion API (`POST /api/events/v1/ingest`, per-project keys, timing-safe compare)
- Dashboard: uptime series, p50/p95/p99, per-route analytics, live incidents
- Plans (Free / Pro / Scale) with API-enforced limits; subscription self-management
- Admin console: users, roles, plan overrides, contact inbox, platform MRR stats
- Contact form persisted to the database; docs/help center

**Experience**
- Interactive 3D hero (R3F) with particles, orbit rings and mouse parallax
- Scroll-driven **exploded-view** showcase of the Orbit probe (5 separable layers)
- Dark/light theme, glassmorphism design system, Framer Motion transitions
- Skeletons, empty states, toasts, modals, keyboard & Escape handling, `prefers-reduced-motion` respected (3D and heavy animation disabled for reduced-motion users and small screens)

## Quick start

```bash
npm run setup          # installs server/ and client/

# configure API env
cp server/.env.example server/.env
# then edit server/.env — set a strong JWT_SECRET (32+ chars)

npm run db:push        # create SQLite schema
npm run db:seed        # admin + demo account with sample telemetry

npm run dev:server     # API on :4000
npm run dev:client     # app on :5173 (proxies /api to :4000)
```

Seeded accounts (print again by re-running the seed; both settable via env):

| Account | Email | Password |
|---|---|---|
| Admin | `admin@orbit.dev` | value of `ADMIN_PASSWORD` in `server/.env` |
| Demo | `demo@orbit.dev` | `OrbitDemo2024!` |

The demo account ships with 48h of clearly-labeled sample traffic so every chart is populated.

## Production

```bash
npm run build          # builds client/dist
NODE_ENV=production npm start   # serves API + static client from :4000
```

- **Database**: SQLite works as-is; switch `provider` to `"postgresql"` in
  `server/prisma/schema.prisma` and point `DATABASE_URL` at your Postgres instance.
- **Billing**: runs in `self-hosted-manual` mode (plan changes apply in-app, no payment collected).
  Set `STRIPE_SECRET_KEY` to switch the UI into Stripe mode for wiring real checkout.
- **Sessions**: httpOnly cookies; set `CLIENT_ORIGIN` to your app origin, `secure` cookies are
  enabled automatically in production.
- **Secrets**: everything lives in `server/.env` (git-ignored). Never commit it.

## Environment variables (`server/.env`)

| Var | Required | Notes |
|---|---|---|
| `API_PORT` | no | default 4000 |
| `JWT_SECRET` | **yes** | 32+ chars |
| `CLIENT_ORIGIN` | no | default `http://localhost:5173` |
| `DATABASE_URL` | yes | `file:./dev.db` or Postgres URL |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | no | seed credentials |
| `CHECK_RUNNER_ENABLED` | no | set `false` to disable background probes |

## Security notes

- bcrypt (12 rounds) password hashing, Zod validation on every input
- Rate limits: 20/15min on auth, 300/min on API, 600/min on ingest
- helmet security headers, CORS locked to `CLIENT_ORIGIN`
- API keys compared in constant time; rotatable per project
- Admin routes gated by role middleware server-side (the UI hides, the API enforces)

## Project structure

```
orbit/
├─ server/          Express 4 + Prisma API
│  ├─ prisma/       schema + seed (demo data)
│  └─ src/          routes, middleware, check runner
└─ client/          React 18 + Vite + Tailwind + R3F
   └─ src/
      ├─ components/  ui kit, layouts, 3D scenes
      ├─ context/     auth, theme, toasts
      ├─ lib/         api client, formatting, plans
      └─ pages/       landing, marketing, auth, app (dashboard/admin)
```

## Demo content disclosure

Testimonials, dashboard-preview numbers and the seeded demo telemetry are **illustrative demo
content**, labeled as such in the UI — not real customer data.
