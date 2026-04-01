# AI transformation - Fun and Games

## Overview

pnpm workspace monorepo using TypeScript. The main app is "The Alchemist's Roadmap: An AI Strategy Quest" — a six-phase interactive web experience with a mystical Midnight Blue/Gold aesthetic.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Validation**: Zod (`zod/v4`)
- **API codegen**: Orval (from OpenAPI spec)
- **AI**: Replit OpenAI integration (gpt-5.2)
- **Frontend**: React + Vite, Tailwind CSS, Framer Motion, shadcn/ui
- **Diagrams**: Mermaid.js (in-browser roadmap rendering)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── alchemist-roadmap/  # React+Vite frontend (The Alchemist's Roadmap)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── integrations-openai-ai-server/  # OpenAI server integration
│   └── integrations-openai-ai-react/   # OpenAI React integration
├── pnpm-workspace.yaml     # pnpm workspace config
├── tsconfig.base.json      # Shared TS options
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## The Alchemist's Roadmap App

A six-phase narrative web application:
- **Phase 1 — The Awakening**: 8-question adaptive persona questionnaire
- **Phase 2 — Drawing the Tarot**: 3D flip card selection of podcast expert guides
- **Phase 3 — The Discovery**: Triptych discovery across Automation, Literacy, Risk buckets
- **Phase 4 — The Forge**: AI-generated Mermaid.js strategy roadmap
- **Phase 5 — Trial of the Council**: Sequential council critiques
- **Phase 6 — The Refinement Chamber**: Chat with experts, apply insights to roadmap

### Aesthetic
- Deep Midnight Blue (#0A0E17) background
- Burnished Gold (#D4AF37) accent
- Playfair Display (serif) + Inter (sans-serif)
- No emojis anywhere

## API Endpoints

All routes at `/api/...`:
- `GET /api/guests?persona=<urlEncodedJSON>` — List all 12 podcast expert guests, optionally AI-ranked by persona
- `POST /api/guests/:guestId/ask` — Ask a guest a question (AI-powered)
- `POST /api/strategy/generate` — Generate AI strategy roadmap (with influencedBy + references per section)
- `POST /api/strategy/critique` — Generate council critique of roadmap
- `POST /api/strategy/refine` — Refine a roadmap section with expert insight

### Key Files
- `artifacts/api-server/src/lib/guests-data.ts` — 12 curated podcast guests dataset
- `artifacts/api-server/src/lib/ai-service.ts` — AI prompt templates (uses gpt-5.2)
- `artifacts/api-server/src/routes/guests.ts` — Guest list + ask-guest endpoints
- `artifacts/api-server/src/routes/strategy.ts` — Strategy generate/critique/refine endpoints
- `lib/api-spec/openapi.yaml` — Full API contract

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` (composite: true). Root `tsconfig.json` lists all packages as project references.

- **Typecheck**: `pnpm run typecheck` (runs `tsc --build --emitDeclarationOnly`)
- **Codegen**: `pnpm --filter @workspace/api-spec run codegen`
- **Dev API**: `pnpm --filter @workspace/api-server run dev`
- **Dev Frontend**: `pnpm --filter @workspace/alchemist-roadmap run dev`

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes at `/api`, validating with Zod schemas from `@workspace/api-zod`.
AI calls via `@workspace/integrations-openai-ai-server` using gpt-5.2 model.

### `artifacts/alchemist-roadmap` (`@workspace/alchemist-roadmap`)

React+Vite SPA at previewPath `/`. Single-page wizard with 6 phases managed by React state.
Uses AlchemistContext for cross-phase state (persona, guests, bucket answers, roadmap).
API calls proxied from Vite dev server to `localhost:8080`.

### `lib/api-spec` (`@workspace/api-spec`)

OpenAPI 3.1 spec (`openapi.yaml`) and Orval codegen config. Generates into:
1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas. Key schemas: `ListGuestsResponse`, `GenerateStrategyBody`, `GenerateStrategyResponse`, `CritiqueStrategyBody`, `CritiqueStrategyResponse`, `RefineStrategyBody`, `RefineStrategyResponse`, `AskGuestBody`, `AskGuestResponse`.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks: `useListGuests`, `useAskGuest`, `useGenerateStrategy`, `useCritiqueStrategy`, `useRefineStrategy`.

### `lib/integrations-openai-ai-server` (`@workspace/integrations-openai-ai-server`)

Server-side OpenAI client using Replit's AI integration. Exports `openai` client configured to use `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`.

### `scripts` (`@workspace/scripts`)

Utility scripts. Run via `pnpm --filter @workspace/scripts run <script>`.
