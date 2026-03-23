# SnapList

SnapList is a desktop-focused web app for identifying household items, suggesting market-based prices, and publishing listings to eBay with minimal manual entry.

## Current State

- Product requirements live in `SnapList_PRD.docx.md`.
- Frontend and backend scaffolds exist in `frontend/` and `backend/`.
- GitHub backlog issues for Phase 1 epics, stories, and sprints already exist in the repository.
- Core feature routes and UI panels are scaffolded, but most integrations still return placeholder `501` responses.

## Workspace Commands

Run these from the repository root:

- `npm run dev:frontend`
- `npm run dev:backend`
- `npm run build`
- `npm run typecheck`

You can also run package-specific commands directly inside `frontend/` or `backend/`.

## Package Commands

### Frontend

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run typecheck`
- `npm run test`

### Backend

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run typecheck`
- `npm run test`

## Docker

You can run the backend only, or the frontend and backend together in Docker.

Setup:

- Copy `backend/.env.example` to `backend/.env`
- Fill in the required env vars for your chosen integrations

Run:

- `docker compose up --build backend`

Run full stack:

- `docker compose up --build`

Stop:

- `docker compose down`

Notes:

- The backend is exposed on `http://localhost:3001`
- The frontend is exposed on `http://localhost:4173`
- SQLite data is stored in `backend/data/` via a bind mount
- The frontend container builds with `VITE_API_URL=http://backend:3001` so it can reach the backend service over the compose network

## Deployment

Recommended targets from the PRD:

- Frontend: Netlify
- Backend: Render or Railway

### Netlify frontend

- Config file: `netlify.toml`
- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`
- Required env var:
  - `VITE_API_URL` should point to the deployed backend base URL

### Render backend

- Config file: `render.yaml`
- Service uses the checked-in backend Dockerfile
- Health check path: `/health`
- Important env vars must be set in Render before the service will boot successfully

### Railway backend

- Railway can use the same `backend/Dockerfile`
- Service root should point at `backend/`
- Expose port `3001`
- Set the same backend env vars listed in `backend/.env.example`

### Deployment checklist

- Set `FRONTEND_URL` on the backend to the real frontend origin
- Set `VITE_API_URL` on the frontend to the real backend origin
- Configure production eBay redirect URI to match the deployed backend callback URL
- Fill in seller policy IDs and merchant location key before testing live publish
- Set either Anthropic or OpenRouter credentials depending on `AI_PROVIDER`
- Configure Resend sender/domain details if you want production email delivery instead of the default scaffold sender

## Environment Setup

Copy `backend/.env.example` to a local `.env` file for backend development and populate the required keys.

Important variables:

- `AI_PROVIDER`
- `ANTHROPIC_API_KEY`
- `OPENROUTER_API_KEY`
- `OPENROUTER_MODEL`
- `EBAY_CLIENT_ID`
- `EBAY_CLIENT_SECRET`
- `EBAY_DEV_ID`
- `EBAY_REDIRECT_URI`
- `UPCITEMDB_API_KEY`
- `RESEND_API_KEY`
- `NOTIFICATION_EMAIL`

## AI Provider Notes

- Set `AI_PROVIDER=anthropic` to call Anthropic directly with `ANTHROPIC_API_KEY`.
- Set `AI_PROVIDER=openrouter` to route Claude-compatible prompts through OpenRouter with `OPENROUTER_API_KEY`.
- Optional OpenRouter settings are documented in `backend/.env.example`.
- If the configured provider call fails during local scaffold work, the backend currently falls back to a deterministic draft generator so the UI flow remains usable.

## Planning Docs

- `SnapList_PRD.docx.md`
- `product-planning/epics-stories-sprints.md`
- `product-planning/current-status.md`
- `product-planning/github-commands.md`
