# Buildesk ProjectPulse

Per-project real estate dashboard for Buildesk CRM — inventory, parking, area, sales, collections, outstanding dues, and construction progress — backed by live Buildesk ERP APIs.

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
NEXT_PUBLIC_API_BASE_URL=https://buildeskerp.azurewebsites.net/api
NEXT_PUBLIC_BUILDESK_DEFAULT_PROJECT_ID=704
BUILDESK_API_KEY=your-api-key
```

- `BUILDESK_API_KEY` is server-only (same `ApiKey` as Postman `jsonData`).
- Browser calls `/api/buildesk/*`; the proxy injects `ApiKey`.

### Live API

```
GET {{url}}/GetSalesDashboard?jsonData={"ProjectId":704,"ApiKey":"..."}
GET {{url}}/GetProjectDetailsV1?jsonData={"ApiKey":"...","ProjectId":0,"PageNumber":1,"PageSize":200,...}
```

Use **Fetch** in the top bar (or on `/projects`) to load every project into the dashboard dropdown. Choosing a project navigates to `/projects/{id}` and reloads dashboard KPIs from `GetSalesDashboard`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

## Deploy on Render

`render.yaml` configures a Node web service with live Buildesk env vars (including `BUILDESK_API_KEY`).

| Setting | Value |
|---|---|
| Runtime | Node |
| Build | `npm ci && npm run build` |
| Start | `npm start` |
| Health check | `/projects` |
| Node | `20.18.1` |

1. Push to GitHub and sync/create the Blueprint (or Manual Web Service).
2. Confirm `BUILDESK_API_KEY` is set on the Render service.
3. Deploy and open the service URL → `/projects` → **Fetch all projects**.

### Notes

- Free tier spins down after idle; the first request can take ~30–60s.
- Change any `NEXT_PUBLIC_*` var → **Manual Deploy** (baked in at build time).
