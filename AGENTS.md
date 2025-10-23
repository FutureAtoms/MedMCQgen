# Repository Guidelines

## Project Structure & Module Organization
- `app/` — Next.js App Router (`page.tsx`, `layout.tsx`, API routes in `app/api/`).
- `components/` — UI components (`ui/` from shadcn, feature components in `mcq/`).
- `lib/` — Core logic: `ai/` (providers, prompt builder, parser), `store/` (Zustand), `storage/` (Dexie), `export/`, `types/`, `utils.ts`.
- `public/` — Static assets. TS path alias: `@/*` (e.g., `@/lib/utils`, `@/components/ui/button`).

## Build, Test, and Development Commands
- `npm run dev` — Start dev server at `http://localhost:3000`.
- `npm run build` — Build production bundle.
- `npm start` — Run production server (after build).
- `npm run lint` — Lint with Next.js + TypeScript rules.

## Coding Style & Naming Conventions
- TypeScript (strict). 2-space indent, no semicolons, double quotes.
- React components as functions. PascalCase for feature components (e.g., `components/mcq/MultiQuestionGenerator.tsx`), lowercase for shadcn UI files (e.g., `components/ui/button.tsx`).
- Prefer named exports. Keep modules cohesive; use aliases (`@/...`) over deep relative paths.

## Testing Guidelines
- No test runner configured. If adding tests:
  - Unit: Vitest + React Testing Library; colocate as `*.test.ts[x]` or under `__tests__/`.
  - E2E: Playwright under `e2e/`.
  - Cover core flows: MCQ generation (providers), parsing, export, and store behavior.

## Commit & Pull Request Guidelines
- Commits: clear, atomic; Conventional Commits recommended (`feat:`, `fix:`, `chore:`).
- Branch names: `feature/<scope>-<desc>` or `fix/<issue>-<desc>`.
- PRs must include: description, linked issues, screenshots/GIFs for UI changes, and notes for env/config updates.
- Ensure `npm run lint` and `npm run build` pass before requesting review.

## Security & Configuration Tips
- Copy `.env.example` to `.env.local`; never commit secrets.
- Provide at least one API key: `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GROK_API_KEY`, or `GLM_API_KEY`. Feature toggles: `ENABLE_*`, default: `DEFAULT_AI_PROVIDER`.
- Keep API calls in server routes (`app/api/*`); do not expose keys client-side.

## Architecture Overview
- Next.js App Router with serverless API routes.
- AI integration in `lib/ai/` (`providers.ts`, `prompt-builder.ts`, `parser.ts`).
- State via Zustand (`lib/store/`), persistence with Dexie (`lib/storage/`), export helpers in `lib/export/`.

