# Feature: Raccoon Rocket Lab Sandbox App

## Feature Description

A wholesome model rocket science fair simulation where raccoon engineers design and launch rockets. The app serves as the "app under development" throughout the Prompts to Process workshop, providing a fun vehicle for demonstrating TDD, E2E testing with Playwright, and other agentic development patterns.

Raccoons adjust rocket design parameters (fin size, fuel, nose cone, parachute) and watch how physics affects flight outcomes. Success is measured by altitude achieved, flight stability, and safe landing.

Uses the Fearnstack (React 19 + Vite, Hono + Bun, Zod) following patterns from the `/developing-with-fearnstack` skill.

## User Story

As a workshop attendee
I want a fun, interactive rocket design simulation with clear testable physics
So that I can practice TDD, E2E testing, and other agentic development patterns on a memorable example

## Problem Statement

The workshop needs a concrete "app under development" that:
- Is engaging and wholesome (no corporate drama)
- Has clear, testable physics calculations and state transitions
- Provides UI interactions for Playwright E2E demonstrations
- Ties into Huntsville's model rocket culture and aerospace heritage
- Uses the Fearnstack patterns attendees will learn

## Solution Statement

Build a Raccoon Rocket Lab simulation with:
- A rocket designer view with parameter sliders and live rocket preview
- A launch view showing rocket flight, apogee, parachute deployment, and landing
- Physics calculations that make parameter choices matter
- Backend API for simulation configuration and flight logging
- Structure optimized for demonstrating TDD and Playwright testing

## Relevant Files

### Fearnstack Skill (Primary Reference)

**Load the `/developing-with-fearnstack` skill** for all stack patterns:
- `overview/quick-start.md` - Project setup patterns
- `overview/architecture.md` - Full-stack mental model
- `domains/frontend/react-19.md` - React 19 patterns
- `domains/backend/hono-fundamentals.md` - Hono API patterns
- `domains/runtime/bun-runtime.md` - Bun workspace setup
- `integration/frontend-backend.md` - Hono RPC + TanStack Query

### New Files

```
sandbox/raccoon-rocket-lab/
├── README.md                    # Setup and run instructions
├── package.json                 # Bun workspace root
├── client/                      # React + Vite frontend
│   ├── package.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── RocketDesigner.tsx     # Parameter sliders + preview
│   │   │   ├── RocketPreview.tsx      # SVG rocket visualization
│   │   │   ├── LaunchPad.tsx          # Launch button + countdown
│   │   │   ├── FlightView.tsx         # Canvas flight animation
│   │   │   ├── Scoreboard.tsx         # Results display
│   │   │   └── ParameterSlider.tsx    # Reusable slider component
│   │   ├── hooks/
│   │   │   ├── useRocketDesign.ts     # Design state management
│   │   │   └── useFlight.ts           # Flight simulation hook
│   │   ├── lib/
│   │   │   ├── physics.ts             # Flight physics calculations
│   │   │   ├── stability.ts           # Stability calculations
│   │   │   └── scoring.ts             # Flight scoring logic
│   │   └── types/
│   │       └── index.ts
│   └── tests/
│       ├── unit/
│       │   ├── physics.test.ts
│       │   └── stability.test.ts
│       └── e2e/
│           └── rocket-lab.spec.ts     # Playwright tests
├── server/                      # Hono + Bun backend
│   ├── package.json
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   │   ├── rockets.ts             # Rocket config CRUD
│   │   │   └── flights.ts             # Flight log endpoints
│   │   └── schemas/
│   │       └── rocket.ts              # Zod schemas
│   └── tests/
│       └── rockets.test.ts
└── shared/                      # Shared types + schemas
    ├── package.json
    └── src/
        ├── types.ts
        └── schemas.ts
```

## Implementation Plan

### Phase 1: Foundation
Set up Bun monorepo with client, server, and shared packages. Configure Vite for React 19, Hono for the API. Verify full-stack "hello world" works.

### Phase 2: Core Implementation
Build physics engine with pure functions for thrust, drag, stability calculations. Create rocket designer UI with parameter sliders. Implement flight animation on canvas.

### Phase 3: Integration
Connect frontend to backend with Hono RPC. Add flight logging. Write Playwright tests for the full design → launch → result flow.

## Step by Step Tasks

### Step 1: Initialize Monorepo
- Create `sandbox/raccoon-rocket-lab/` directory
- Initialize root `package.json` with Bun workspaces configuration
- Create `client/`, `server/`, `shared/` directories with package.json files
- Set up shared tsconfig base

### Step 2: Set Up Shared Package
- Define `RocketDesign` type (finSize, finCount, fuelAmount, noseCone, bodyDiameter, parachuteSize)
- Define `FlightResult` type (maxAltitude, stability, landingSpeed, score)
- Define `FlightPhase` enum (DESIGN, COUNTDOWN, LAUNCH, ASCENT, APOGEE, DESCENT, LANDED)
- Create Zod schemas for validation
- Export all types and schemas

### Step 3: Set Up Hono Backend
- Initialize Hono app with Bun
- Create `/api/rockets` routes (save/load designs)
- Create `/api/flights` routes (log flight results)
- Add Zod validation middleware
- Write basic API tests

### Step 4: Set Up Vite + React Client
- Initialize Vite with React 19
- Configure dev proxy to backend
- Create App.tsx shell with two views: Designer and Flight
- Add basic styling (keep it simple)
- Verify dev server runs

### Step 5: Implement Physics Engine
- `calculateThrust(fuelAmount)` - returns thrust curve over time
- `calculateDrag(velocity, noseCone, bodyDiameter)` - returns drag force
- `calculateStability(finSize, finCount, bodyDiameter)` - returns stability factor
- `simulateFlight(design)` - returns array of positions over time
- Write unit tests for each function with boundary cases

### Step 6: Implement Stability Calculations
- Center of gravity calculation based on fuel and nose cone
- Center of pressure calculation based on fins
- Stability margin = (CP - CG) / bodyDiameter
- Margin < 1 = unstable, 1-2 = stable, > 2 = overstable
- Write unit tests for stability edge cases

### Step 7: Build Parameter Slider Component
- Reusable slider with label, min, max, step, value, onChange
- Display current value
- Optional unit label (cm, g, etc.)

### Step 8: Build Rocket Designer Component
- Sliders for: fin size (1-10cm), fin count (3 or 4), fuel (10-50g), nose cone (pointed/rounded/blunt), body diameter (2-5cm), parachute (10-30cm)
- Live stability indicator (red/yellow/green)
- "Launch" button (disabled if unstable)

### Step 9: Build Rocket Preview Component
- SVG rendering of rocket based on current design
- Updates live as sliders change
- Show fins, body, nose cone proportionally

### Step 10: Build Flight View Component
- Canvas showing launch pad, sky, ground
- Animate rocket along trajectory from simulateFlight()
- Show parachute deployment at apogee
- Show landing (soft or crash based on parachute)

### Step 11: Build Scoreboard Component
- Display after landing: max altitude, stability rating, landing speed, total score
- "Design Again" button to return to designer

### Step 12: Connect to Backend
- Save designs to backend on launch
- Log flight results after landing
- Use TanStack Query for data fetching
- Set up Hono RPC client

### Step 13: Add Playwright E2E Tests
- Test: can adjust all sliders
- Test: stability indicator updates based on design
- Test: launch button triggers flight animation
- Test: scoreboard appears after landing
- Test: full flow from design to result

### Step 14: Polish and Documentation
- Add raccoon mascot graphic to header
- Write README with setup instructions
- Ensure all tests pass
- Run validation commands

## Testing Strategy

### Unit Tests
- Physics calculations (thrust, drag, altitude curves)
- Stability calculations (CG, CP, margin)
- Scoring logic (altitude points, stability bonus, landing penalty)
- Zod schema validation

### Integration Tests
- API routes accept valid designs, reject invalid
- Flight results are logged correctly
- Design → simulate → score pipeline works end-to-end

### E2E Tests (Playwright)
- Sliders update rocket preview
- Stability indicator reflects design choices
- Launch sequence animates correctly
- Scoreboard displays accurate results
- Full user journey from design to launch to results

### Edge Cases
- Minimum fuel (rocket barely lifts off)
- Maximum fuel (heavy, lower altitude)
- Tiny fins (unstable flight)
- Huge fins (overstable, weathercocks)
- No parachute equivalent (fast descent, crash)
- All parameters at extremes

## Acceptance Criteria

- [ ] App runs with `bun install && bun dev` from sandbox/raccoon-rocket-lab/
- [ ] All 6 design parameter sliders work and update preview
- [ ] Stability indicator shows red/yellow/green based on design
- [ ] Launch button triggers flight animation on canvas
- [ ] Rocket visually ascends, reaches apogee, deploys parachute, descends
- [ ] Scoreboard displays results after landing
- [ ] At least 5 physics unit tests pass
- [ ] At least 3 Playwright E2E tests pass
- [ ] README documents setup and scripts

## Validation Commands

- `cd sandbox/raccoon-rocket-lab && bun install` - Install dependencies
- `cd sandbox/raccoon-rocket-lab/shared && bun test` - Run shared package tests
- `cd sandbox/raccoon-rocket-lab/server && bun test` - Run API tests
- `cd sandbox/raccoon-rocket-lab/client && bun test` - Run unit tests
- `cd sandbox/raccoon-rocket-lab/client && bun run build` - Verify production build
- `cd sandbox/raccoon-rocket-lab && bun dev` - Start dev servers (manual check)
- `cd sandbox/raccoon-rocket-lab/client && bun run test:e2e` - Run Playwright tests

## Notes

- **Use `/developing-with-fearnstack` skill** for all stack patterns
- Create git worktree for implementation: `.worktrees/raccoon-rocket-lab`
- Keep physics pure and testable - all calculations are functions, no side effects
- Rocket preview is SVG for simplicity; flight animation uses canvas
- Raccoon theming is visual polish - focus on functionality first
- Future workshop modules will layer on: monitoring, hooks, AGENTS.md, devcontainer
- Physics can be simplified - educational accuracy matters less than testability
