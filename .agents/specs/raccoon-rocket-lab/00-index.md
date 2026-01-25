# Raccoon Rocket Lab - Phase Index

## Overview

A model rocket science fair simulation where raccoon engineers design and launch rockets. This app serves as the workshop's "app under development" for demonstrating TDD, E2E testing with Playwright, and other agentic development patterns.

**True Goal:** Provide a fun, memorable teaching vehicle that makes abstract testing concepts concrete.

## Phase Breakdown

### Phase 1: Foundation
**File:** `01-foundation.md`
**Dependencies:** None
**Goals:** Turborepo monorepo with Bun, shared types, hello world full-stack
**Validation:** `bun install && bun build && bun dev` works, turbo caching active
**Workshop tie-in:** Production-style monorepo setup, Turborepo orchestration

### Phase 2: Backend API
**File:** `02-backend-api.md`
**Dependencies:** Phase 1
**Goals:** Hono routes with Zod validation, API tests
**Validation:** `bun test` passes in server package
**Workshop tie-in:** Type-safe APIs, Zod validation patterns

### Phase 3: Physics Engine (TDD Focus)
**File:** `03-physics-engine.md`
**Dependencies:** Phase 1
**Goals:** Pure physics functions with comprehensive tests
**Validation:** `bun test` passes with 5+ physics tests
**Workshop tie-in:** **Primary TDD demonstration** - test-first pure functions

### Phase 4: Rocket Designer UI
**File:** `04-rocket-designer.md`
**Dependencies:** Phase 1, Phase 3
**Goals:** Parameter sliders, rocket preview, stability indicator
**Validation:** Client builds, sliders render and update state
**Workshop tie-in:** React component patterns, state management

### Phase 5: Flight Animation
**File:** `05-flight-animation.md`
**Dependencies:** Phase 3, Phase 4
**Goals:** Canvas flight view, animation loop, scoreboard
**Validation:** Launch triggers animation, scoreboard displays
**Workshop tie-in:** Visual feedback, state machines

### Phase 6: Integration + E2E
**File:** `06-integration-e2e.md`
**Dependencies:** All previous phases
**Goals:** Hono RPC connection, Playwright tests, polish
**Validation:** All validation commands pass, 3+ E2E tests pass
**Workshop tie-in:** **Primary Playwright demonstration** - E2E testing patterns

## Execution Order

Execute phases in order. Each phase must be validated before proceeding.

```
Phase 1: Foundation ─────────────────────┐
                                         │
Phase 2: Backend API ←───────────────────┤
                                         │
Phase 3: Physics Engine (TDD) ←──────────┤
                                         │
Phase 4: Rocket Designer UI ←────────────┴── depends on 1, 3
                                         │
Phase 5: Flight Animation ←──────────────┴── depends on 3, 4
                                         │
Phase 6: Integration + E2E ←─────────────┴── depends on all
```

## Workshop Teaching Moments

| Phase | Primary Teaching Focus |
|-------|----------------------|
| 1 | Fearnstack setup, Bun workspaces |
| 2 | Zod validation, API testing |
| **3** | **TDD with pure functions** - write tests first, watch them fail, implement |
| 4 | React patterns, component composition |
| 5 | Animation, state machines |
| **6** | **Playwright E2E** - user journey testing, visual assertions |

## Original Spec

The complete original specification is available in `00-original.md` for reference.

## Monorepo Structure

```
sandbox/raccoon-rocket-lab/
├── apps/
│   ├── client/          # React + Vite frontend
│   └── server/          # Hono + Bun backend
├── packages/
│   └── shared/          # Types + Zod schemas
├── turbo.json           # Build orchestration
└── package.json         # Workspace root
```

## Notes

- **Use `/developing-with-fearnstack` skill** for all stack patterns
- **Turborepo** orchestrates builds - shared builds before apps
- Create git worktree before starting: `.worktrees/raccoon-rocket-lab`
- Phase 3 is intentionally structured for TDD demonstration - tests come FIRST
- Phase 6 E2E tests validate the full user journey
- Keep physics educational, not NASA-accurate - testability > realism
