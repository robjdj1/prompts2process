# Raccoon Rocket Lab Architecture

This document describes the technical architecture of the Raccoon Rocket Lab sandbox application, a full-stack TypeScript project demonstrating modern development patterns with comprehensive testing and analysis tooling.

## Overview

Raccoon Rocket Lab is a rocket flight simulator where users design rockets, launch them, and compete for high scores on a leaderboard. The application showcases patterns suitable for agentic software engineering workflows.

```mermaid
flowchart TB
    subgraph Client["Client (React 19)"]
        UI[UI Components]
        Hooks[Custom Hooks]
        Query[TanStack Query]
        Physics[Physics Simulation]
    end

    subgraph Server["Server (Hono)"]
        Routes[API Routes]
        Store[Store Layer]
        Validation[Zod Validation]
    end

    subgraph Database["SQLite"]
        Rockets[(rockets)]
        Flights[(flights)]
    end

    subgraph Shared["Shared Package"]
        Types[TypeScript Types]
        Schemas[Zod Schemas]
    end

    Client -->|HTTP /api/*| Server
    Server --> Database
    Client --> Shared
    Server --> Shared
```

## Technology Stack

| Layer | Technology | Version | Purpose |
|-------|------------|---------|---------|
| Runtime | Bun | 1.1.0 | Package manager, runtime, bundler |
| Frontend | React | 19.0.0 | UI framework |
| Build Tool | Vite | 6.0.0 | Dev server, production bundler |
| Data Fetching | TanStack Query | 5.90.20 | Server state management |
| Backend | Hono | 4.6.0 | Web framework |
| Validation | Zod | 3.24.0 | Schema validation |
| Database | SQLite | Native | Persistent storage |
| Unit Testing | Vitest | 4.0.18 | Test runner |
| E2E Testing | Playwright | 1.58.0 | Browser automation |
| Mutation Testing | Stryker | 9.4.0 | Test quality analysis |
| Linting | Biome | 2.3.12 | Formatting and linting |
| Dead Code | Knip | 5.82.1 | Unused code detection |
| Orchestration | Turborepo | 2.3.0 | Monorepo task runner |

## Monorepo Structure

The project uses Turborepo with Bun workspaces for monorepo management.

```mermaid
flowchart TB
    subgraph Root["raccoon-rocket-lab/"]
        pkg[package.json]
        turbo[turbo.json]
        tsconfig[tsconfig.base.json]
    end

    subgraph Apps["apps/"]
        client["client/"]
        server["server/"]
    end

    subgraph Packages["packages/"]
        shared["shared/"]
    end

    Root --> Apps
    Root --> Packages

    client -->|workspace:*| shared
    server -->|workspace:*| shared
```

### Directory Layout

```
sandbox/raccoon-rocket-lab/
├── apps/
│   ├── client/              # React frontend
│   │   ├── src/
│   │   │   ├── components/  # UI components
│   │   │   ├── hooks/       # State management
│   │   │   ├── lib/         # Utilities
│   │   │   └── queries/     # TanStack Query configs
│   │   └── tests/           # Unit and E2E tests
│   └── server/              # Hono backend
│       └── src/
│           └── routes/      # API endpoints
├── packages/
│   └── shared/              # Shared types and schemas
├── turbo.json               # Build pipeline config
├── biome.json               # Linting config
├── knip.json                # Dead code config
└── Makefile                 # Development commands
```

## Client Architecture

### Component Hierarchy

The application has three main component groups:

```mermaid
flowchart TD
    App["App.tsx"]

    App --> RD["RocketDesigner"]
    App --> MC["MissionControl"]
    App --> LB["Leaderboard"]

    RD --> RP["RocketPreview"]
    RD --> SI["StabilityIndicator"]

    MC --> FV["FlightView"]
    MC --> SB["Scoreboard"]
```

**Design Phase Components:**

| Component | Purpose |
|-----------|---------|
| RocketDesigner | Main design interface with parameter controls |
| RocketPreview | Visual rocket rendering |
| StabilityIndicator | Shows stability rating |
| ParameterSlider | Adjusts numeric values |
| ToggleButton | Selects nose cone type |

**Flight Phase Components:**

| Component | Purpose |
|-----------|---------|
| MissionControl | Flight observation container |
| ObservationWindow | Viewport for flight animation |
| RaccoonCharacter | Animated mascot |
| LaunchPad | Countdown display |
| FlightView | Flight trajectory visualization |
| Scoreboard | Final score display |

### State Management

The client uses a combination of local React state and TanStack Query:

- **Local State** - Rocket design parameters, flight simulation state
- **Server State** - Leaderboard data via TanStack Query

Custom hooks encapsulate state logic:

| Hook | Purpose |
|------|---------|
| `useRocketDesign` | Manages rocket parameter state |
| `useFlight` | Controls flight simulation lifecycle |

### Key Libraries

```
src/lib/
├── api.ts          # Fetch-based API client
├── queryClient.ts  # TanStack Query configuration
├── physics.ts      # Flight physics simulation
├── trajectory.ts   # Animation frame interpolation
├── stability.ts    # Stability calculations
└── scoring.ts      # Score computation
```

## Server Architecture

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |
| POST | `/api/rockets` | Create rocket design |
| GET | `/api/rockets/:id` | Get specific rocket |
| GET | `/api/rockets` | List recent rockets |
| POST | `/api/flights` | Record flight result |
| GET | `/api/flights` | List recent flights |
| GET | `/api/leaderboard` | Get top scores |

### Database Schema

```mermaid
erDiagram
    rockets {
        text id PK "UUID"
        text name "nullable"
        real finSize
        integer finCount
        real fuelAmount
        text noseCone "pointed|rounded|blunt"
        real bodyDiameter
        real parachuteSize
        text createdAt "ISO timestamp"
        text updatedAt "ISO timestamp"
    }

    flights {
        text id PK "UUID"
        text rocketId FK
        text launchDate "ISO timestamp"
        real maxAltitude
        real maxVelocity
        real flightDuration
        text phases "JSON array"
        integer success "0|1"
        text notes "nullable"
        real score "nullable"
    }

    rockets ||--o{ flights : "has"
```

### Store Layer

The store layer (`src/store.ts`) provides data access functions:

- Pure functions for CRUD operations
- SQLite prepared statements with parameter binding
- Date serialization as ISO strings
- JSON serialization for nested data (flight phases)

## Shared Package

The shared package (`packages/shared/`) defines the contract between client and server.

### Types

```typescript
type NoseCone = "pointed" | "rounded" | "blunt"

type FlightPhase =
  | "pre-launch" | "ignition" | "powered-ascent"
  | "coast" | "apogee" | "descent" | "recovery"

interface RocketDesignInput {
  name?: string
  finSize: number
  finCount: number
  fuelAmount: number
  noseCone: NoseCone
  bodyDiameter: number
  parachuteSize: number
}

interface RocketDesign extends RocketDesignInput {
  id: string
  createdAt: string
  updatedAt: string
}

interface FlightResult {
  id: string
  rocketId: string
  launchDate: string
  maxAltitude: number
  maxVelocity: number
  flightDuration: number
  phases: FlightPhaseEvent[]
  success: boolean
  notes?: string
  score?: number
}
```

### Zod Schemas

Zod schemas mirror the types for runtime validation on both client and server.

## Data Flow

The client communicates with the server through a Vite proxy that forwards `/api/*` requests.

```mermaid
flowchart LR
    subgraph Browser
        Client["React App"]
    end

    subgraph Backend
        Server["Hono API"]
        DB[("SQLite")]
    end

    Client -->|"POST /api/rockets"| Server
    Client -->|"POST /api/flights"| Server
    Client -->|"GET /api/leaderboard"| Server
    Server <--> DB
```

### Request Flow

1. **Design Phase** - User adjusts rocket parameters, client calculates stability locally
2. **Launch Phase** - Client runs physics simulation locally, generates flight data
3. **Save Rocket** - `POST /api/rockets` with design parameters, server validates with Zod
4. **Save Flight** - `POST /api/flights` with simulation results
5. **Leaderboard** - `GET /api/leaderboard` fetches top scores via TanStack Query

### Vite Proxy Configuration

The client proxies API requests to the backend:

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: process.env.API_URL || 'http://localhost:35800',
        changeOrigin: true
      }
    }
  }
})
```

## Flight Simulation

### State Machine

```mermaid
stateDiagram-v2
    [*] --> PreLaunch: Initialize
    PreLaunch --> Ignition: Start countdown
    Ignition --> PoweredAscent: Engine ignites
    PoweredAscent --> Coast: Fuel depleted
    Coast --> Apogee: Velocity = 0
    Apogee --> Descent: Gravity takes over
    Descent --> Recovery: Parachute deploys
    Recovery --> [*]: Landing

    note right of PoweredAscent: Thrust follows bell curve
    note right of Descent: Drag based on nose cone
```

### Physics Engine

The physics simulation (`src/lib/physics.ts`) models:

| Parameter | Formula/Value |
|-----------|---------------|
| Gravity | 9.81 m/s^2 |
| Time step | 0.1 seconds |
| Thrust curve | Bell-shaped (sine wave) |
| Drag coefficient | Pointed: 0.3, Rounded: 0.5, Blunt: 0.8 |

### Stability Calculation

```
stability = 2 * (finSize/10) * (finCount/3) + 0.5 - (bodyDiameter-2)/3
```

| Range | Rating |
|-------|--------|
| < 1.0 | Unstable |
| 1.0 - 2.0 | Stable |
| > 2.0 | Overstable |

### Scoring System

| Category | Points | Criteria |
|----------|--------|----------|
| Altitude | 0-50 | Normalized to 2000m reference |
| Stability | 0-25 | Stable: 25, Overstable: 15, Unstable: 0 |
| Landing | 0-25 | Penalty for high landing speed |
| **Total** | **0-100** | |

## Testing Infrastructure

### Unit Tests (Vitest)

Configuration in `vitest.config.ts`:

- Environment: jsdom
- Test patterns: `src/**/*.test.ts(x)`, `tests/unit/**/*.test.ts(x)`
- Global assertions enabled
- Setup file: `tests/setup.ts`

```bash
bun run test         # Run tests
bun run test:watch   # Watch mode
```

### E2E Tests (Playwright)

Configuration in `playwright.config.ts`:

- Browser: Chromium
- Test directory: `tests/e2e`
- Base URL: `http://127.0.0.1:35806`
- Automatic dev server startup

```bash
bun run test:e2e     # Run E2E tests
```

### Mutation Testing (Stryker)

Configuration in `stryker.config.mjs`:

- Mutates: `src/lib/*.ts`, `src/hooks/useFlight.ts`
- Test runner: Vitest
- Thresholds: High 80%, Low 60%, Break 64%

```bash
make mutation        # Run mutation testing
```

Reports generated at `reports/mutation/mutation.html`.

## Static Analysis

### Biome

Configuration in `biome.json`:

| Setting | Value |
|---------|-------|
| Indent | 2 spaces |
| Line width | 100 characters |
| Quotes | Double |
| Semicolons | Always |
| Trailing commas | Yes |

```bash
bun run lint         # Check issues
bun run lint:fix     # Auto-fix
```

### Knip

Configuration in `knip.json`:

Detects unused:

- Imports and exports
- Dependencies
- Files

```bash
make deadcode        # Run dead code analysis
```

## Build System

### Turborepo Pipeline

```mermaid
flowchart LR
    subgraph Build["build"]
        SB[shared:build]
        CB[client:build]
        SVB[server:build]
    end

    subgraph Test["test"]
        CT[client:test]
        SVT[server:test]
    end

    subgraph Lint["lint"]
        L[All workspaces]
    end

    SB --> CB
    SB --> SVB
    SB --> CT
    SB --> SVT
    SB --> L
```

Task definitions in `turbo.json`:

| Task | Dependencies | Cache |
|------|--------------|-------|
| build | ^build | Yes |
| dev | - | No (persistent) |
| test | ^build | Yes |
| lint | ^build | Yes |
| test:mutation | ^build | Yes |
| deadcode | - | Yes |

### Outputs

Build artifacts:

- `dist/**` - Compiled JavaScript
- TypeScript declarations (`.d.ts`)
- Source maps

## Docker Configuration

### Development Containers

| Service | Port | Image |
|---------|------|-------|
| client | 35806 | `oven/bun:1.1` |
| server | 35800 | `oven/bun:1.1` |
| playwright | - | `mcr.microsoft.com/playwright` |

### Test Environment

The `docker-compose.test.yml` orchestrates E2E testing:

1. Server starts and exposes health endpoint
2. Client waits for server health check
3. Playwright container runs tests against client

## Development Commands

### From Repository Root

| Command | Description |
|---------|-------------|
| `make web` | Start client and server |
| `make web-down` | Stop servers |
| `make web-status` | Check if running |
| `make test` | Run all tests |
| `make mutation` | Run Stryker |
| `make deadcode` | Run Knip |

### From `sandbox/raccoon-rocket-lab/`

| Command | Description |
|---------|-------------|
| `bun run dev` | Start dev servers |
| `bun run build` | Build all packages |
| `bun run test` | Run Vitest |
| `bun run lint` | Run Biome |
| `bun run test:e2e` | Run Playwright |
