# Buildesk ProjectPulse

Frontend-only per-project real estate dashboard for Buildesk CRM. Inventory, parking, area, sales, collections, outstanding dues, and construction progress — powered by typed mock data that can be swapped for a real API.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui primitives
- Recharts, TanStack Query v5, Zustand
- lucide-react, date-fns

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — redirects to `/projects`.

## Environment

Copy `.env.example` to `.env.local`:

```
NEXT_PUBLIC_USE_MOCK=false
NEXT_PUBLIC_API_BASE_URL=https://buildeskerp.azurewebsites.net
NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID=706
# BUILDESK_AUTH_TOKEN=   # server-only, attached by /api/buildesk proxy
```

- `NEXT_PUBLIC_USE_MOCK=true` — local screenshot mock data.
- `NEXT_PUBLIC_USE_MOCK=false` — live Buildesk ERP via `GetSalesDashboard?jsonData={"ProjectId":…}`.
- Browser calls go to `/api/buildesk/*` (Next.js proxy) so `BUILDESK_AUTH_TOKEN` stays server-side.

Force a mock failure for error-state testing (mock mode only): append `?fail=1`.

### Live API

Primary endpoint:

`GET {API_BASE}/api/GetSalesDashboard?jsonData={"ProjectId":706}`

Mapped in `src/lib/api/buildesk/mapSalesDashboard.ts` into the ProjectPulse overview model. Open `/projects/706` after switching mock off.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

## API swap

Components and hooks only import from `src/lib/api/projectService.ts`. When the backend is ready, set the env vars above. Endpoint path builders live in `src/lib/api/endpoints.ts`.

## Deploy on Render

This repo includes `render.yaml` (Blueprint) and is configured for a Node web service:

| Setting | Value |
|---|---|
| Runtime | Node |
| Build | `npm ci && npm run build` |
| Start | `npm start` (`next start --hostname 0.0.0.0`, uses Render’s `PORT`) |
| Health check | `/projects` |
| Node | `20.18.1` (`.node-version` / `NODE_VERSION`) |

### Option A — Blueprint (recommended)

1. Push this repo to GitHub (already linked as `origin` if you use the existing remote).
2. Open [https://dashboard.render.com](https://dashboard.render.com) → **New** → **Blueprint**.
3. Connect the GitHub repo and select the branch (`main`).
4. Render reads `render.yaml` and creates **buildesk-projectpulse**.
5. Set `NEXT_PUBLIC_API_BASE_URL` if prompted (leave blank while using mocks).
6. Click **Apply** and wait for the first deploy.
7. Open the service URL (e.g. `https://buildesk-projectpulse.onrender.com`).

### Option B — Manual Web Service

1. Push the latest code to GitHub.
2. Dashboard → **New** → **Web Service** → select the repo.
3. Configure:
   - **Name:** `buildesk-projectpulse`
   - **Runtime:** Node
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Instance type:** Free (or paid)
4. **Environment** tab — add:
   - `NODE_VERSION` = `20.18.1`
   - `NEXT_PUBLIC_USE_MOCK` = `true`
   - `NEXT_PUBLIC_API_BASE_URL` = _(empty for now)_
   - `NEXT_TELEMETRY_DISABLED` = `1`
5. Deploy. After it goes live, visit `/projects`.

### Notes

- Free tier spins down after idle; the first request can take ~30–60s.
- Change any `NEXT_PUBLIC_*` var → **Manual Deploy** (they are baked in at build time).
- When the real API exists: set `NEXT_PUBLIC_USE_MOCK=false` and `NEXT_PUBLIC_API_BASE_URL` to your API origin, then redeploy.
