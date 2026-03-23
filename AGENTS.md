# AGENTS.md

This repository currently contains a single product requirements document: `SnapList_PRD.docx.md`.

There is no application code, package manifest, lockfile, test runner config, linter config, formatter config,
or CI workflow checked in yet. Treat this file as guidance for agents bootstrapping or extending the project.

## Current Repository Facts

- The only checked-in project file is `SnapList_PRD.docx.md`.
- No `package.json`, lockfile, app source, test runner config, linter config, or CI workflow exists yet.
- Conclusion: there are no executable build, lint, or test commands available today.

## Product Direction From The PRD

The PRD describes a desktop-focused web app with this intended architecture:

- Frontend: React 18 + Vite
- Styling: Tailwind CSS
- Backend: Node.js + Express
- Storage: SQLite via `better-sqlite3`
- APIs: Anthropic Claude, eBay Browse API, eBay Sell API, UPCitemdb, Resend
- Hosting targets: Netlify for frontend, Railway or Render for backend

Unless the repository later introduces a different stack, agents should align new code with that architecture.

## Rule Files

No Cursor or Copilot rule files were found during analysis.

- No `.cursorrules`
- No files under `.cursor/rules/`
- No `.github/copilot-instructions.md`

If any of those files are added later, update this document and treat them as higher-priority repo guidance.

## Build / Lint / Test Commands

### What is true right now

- No verified build command exists yet.
- No verified lint command exists yet.
- No verified test command exists yet.
- No verified single-test command exists yet.

Agents should not invent commands. If asked to run builds or tests now, report that no runnable project exists yet.

### Expected command conventions once the app is scaffolded

When adding the first `package.json`, prefer standard scripts so future agents have predictable entry points:

- Install dependencies: `npm install`
- Frontend dev server: `npm run dev`
- Backend dev server: `npm run dev:server`
- Full local dev: `npm run dev:all`
- Production build: `npm run build`
- Preview built frontend: `npm run preview`
- Lint all code: `npm run lint`
- Format check: `npm run format:check`
- Format write: `npm run format`
- Run all tests: `npm test`
- Run tests in watch mode: `npm run test:watch`
- Run a single test file: `npm test -- path/to/test-file`
- Run a single test by name: `npm test -- -t "test name"`
- Run backend-only tests: `npm run test:server`
- Run frontend-only tests: `npm run test:client`
- Typecheck: `npm run typecheck`

### Recommended test runner behavior

If this project uses Vitest, keep these single-test patterns available:

- Single file: `npx vitest run src/path/file.test.ts`
- Single test name: `npx vitest run -t "test name"`

If this project uses Jest instead, mirror the same ergonomics:

- Single file: `npx jest src/path/file.test.ts`
- Single test name: `npx jest -t "test name"`

Whichever runner is chosen, preserve documented commands for all tests, one test file, one test case by name, and coverage.

## Code Style Guidance

Because no formatter or lint rules exist yet, agents should follow conservative TypeScript/React/Node conventions.

### Language and typing

- Prefer TypeScript for both frontend and backend.
- Use ESM modules unless the repo clearly chooses CommonJS.
- Enable strict typing and keep `any` rare and justified.
- Prefer explicit return types on exported functions and public utilities.
- Model external API payloads with named types or schemas.
- Narrow unknown data at boundaries before use.
- Prefer `type` for object shapes and unions; use `interface` when extension is intentional.

### Imports

- Group imports as: Node built-ins, third-party packages, internal aliases, then relative imports.
- Separate groups with a single blank line.
- Avoid deep relative paths when a stable alias can be introduced.
- Remove unused imports immediately.
- Prefer named exports over default exports for shared modules.

### Formatting

- Use Prettier-compatible formatting even before Prettier is installed.
- Prefer single quotes in TS/JS unless the repo formatter chooses otherwise.
- Keep trailing commas where valid in multiline literals.
- Split long argument lists and object literals for readability.
- Use semicolons consistently if the repo adopts them; otherwise stay consistent within the file.
- Avoid alignment-only spacing.

### Naming conventions

- Components: `PascalCase`
- Hooks: `useCamelCase`
- Functions and variables: `camelCase`
- Constants with true global immutability: `UPPER_SNAKE_CASE`
- React component files: `PascalCase.tsx`
- Utility files: `camelCase.ts` unless the repo later standardizes on kebab-case
- Test files: `*.test.ts`, `*.test.tsx`, or `*.spec.ts`

### React frontend conventions

- Prefer functional components and hooks.
- Keep components focused; move API calls and transformation logic out of large view components.
- Use controlled form state for editable listing fields.
- Treat AI-generated values as editable suggestions, not immutable truth.
- Represent async UI states explicitly: idle, loading, success, error.
- Do not leak secrets, tokens, or API keys to the client bundle.

### Backend conventions

- Keep route handlers thin; move integrations into service modules.
- Isolate eBay, Anthropic, UPCitemdb, and Resend clients behind small adapters.
- Validate request input and third-party responses at the boundary.
- Centralize env parsing and fail fast on missing required variables.
- Store OAuth and API-sensitive data only on the backend.
- Keep database access behind repository or data-access modules.

### Error handling

- Never swallow errors silently.
- Throw typed or clearly classified errors in shared services.
- Convert internal errors into user-safe API responses.
- Log enough context for debugging, but never log secrets or raw tokens.
- Show human-readable UI errors with actionable next steps.
- Preserve provider error codes in logs and map them to friendly frontend copy.

### Testing expectations

- Add tests alongside new behavior, not as a later cleanup step.
- Favor fast unit tests for transforms, pricing logic, and API adapters.
- Add integration tests for Express routes and critical listing flows.
- Mock third-party APIs in tests; never hit live paid services in CI.
- Cover failure cases, especially API errors, invalid AI output, and missing auth tokens.
- Add a regression test for bug fixes when practical.

### Data and API boundaries

- Treat AI responses as untrusted input until validated.
- Normalize item condition, category, and pricing data before persistence.
- Keep PRD-defined constraints visible in code, such as title length and required approval before posting.
- Do not store item photos server-side longer than needed if the implementation follows the PRD.
- Ensure frontend never directly calls privileged eBay sell endpoints with secrets.

### File and project organization

- Keep frontend and backend directories clearly separated.
- Prefer feature-oriented structure when flows span UI, validation, and API calls.
- Avoid giant utility files; keep modules cohesive.
- Co-locate tests with source files or use a consistent mirrored `tests/` layout.
- Add README updates when introducing new commands, env vars, or services.

## Agent Working Agreement

- Read `SnapList_PRD.docx.md` before implementing major features.
- Follow the PRD unless newer code or docs supersede it.
- If code and PRD disagree, trust the checked-in implementation for local consistency and note the mismatch.
- When scaffolding the project, add explicit scripts for build, lint, test, typecheck, and single-test execution.
- When introducing tooling, update this file with verified commands instead of leaving placeholders.

## First Update To Make Later

As soon as real project files exist, replace the provisional command section with exact verified commands from `package.json`, workspace config, test runner config, linter config, formatter config, and CI workflow files.

This document should evolve from PRD-based guidance into codebase-specific operating instructions.
