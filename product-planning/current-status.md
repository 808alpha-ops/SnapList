# SnapList Current Status

This snapshot compares the current repository and GitHub backlog against the Phase 1 plan in `SnapList_PRD.docx.md`.

## GitHub Backlog Status

- Phase 1 planning has already been pushed to GitHub issues.
- Epics exist as issues `#1` through `#7`.
- Stories exist as issues `#8` through `#39`.
- Sprint placeholders exist as issues `#40` through `#45`.
- A GitHub Project check could not be completed because the current `gh` token is missing the `read:project` scope.

## Repository Status By Area

### Foundation

- `frontend/` exists with React 18, Vite, Tailwind, and React Query.
- `backend/` exists with Express, TypeScript, SQLite, and service stubs.
- Root workspace orchestration now exists in `package.json`.
- Shared backend types exist in `backend/src/types/index.ts` and frontend types exist in `frontend/src/types/index.ts`.
- Environment variables are documented in `backend/.env.example`, but strict startup validation is not implemented yet.

### Persistence and Error Handling

- SQLite setup exists in `backend/src/db/index.ts` and `backend/src/db/schema.ts`.
- Listing and token tables are created automatically on backend startup.
- Central error middleware exists in `backend/src/middleware/errorHandler.ts`.
- Token encryption at rest is not implemented yet.

### Capture and Review UI

- The single-page shell exists in `frontend/src/App.tsx`.
- Capture, review, pricing, success, and history components all exist as UI placeholders.
- Barcode, text search, editable review fields, and pricing controls are not implemented yet.

### API and Integrations

- Backend routes are mounted for auth, barcode, identify, pricing, listing, and history.
- Most feature routes currently return `501` scaffold responses.
- eBay OAuth is not implemented yet in `backend/src/routes/auth.ts` and `backend/src/services/ebay-auth.ts`.
- eBay listing publish, Browse pricing, Claude identification, UPC lookup, and notification flows still need end-to-end implementation.

## Story Progress View

### Likely complete or mostly complete

- `E1-S1` Scaffold React, Express, and SQLite app foundation
- `E1-S4` Configure SQLite persistence
- `E1-S5` Standardize logging and error handling (partial)
- `E2-S1` Build single-page capture step flow (partial shell only)

### Started but not finished

- `E1-S2` Create shared TypeScript data models
- `E1-S3` Add env validation and startup checks
- `E5-S2` Refresh and persist eBay tokens securely

### Not started in code yet

- Most stories from `E2-S2` onward remain backlog items rather than implemented features.
- The highest-risk missing items are `E3-S1`, `E4-S1`, `E5-S1`, and `E5-S3` because they block the full item-to-listing flow.

## Recommended Next Sprint Focus

1. Finish startup validation and shared data contracts.
2. Implement eBay OAuth and token refresh flow.
3. Replace placeholder pricing, identify, and listing routes with real service integrations.
4. Convert the frontend placeholder panels into connected step-by-step workflows.
