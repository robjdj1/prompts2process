# Phase 1: Foundation

## Phase Description

Set up a production-style Turborepo monorepo with Bun, containing client, server, and shared packages. This demonstrates a realistic project structure beyond toy examples - with proper build orchestration, caching, and task pipelines.

## Phase Dependencies

None - Foundation Phase

## Phase Goals

- Initialize Turborepo monorepo with Bun as package manager
- Configure turbo.json pipeline for build/dev/test/lint tasks
- Set up shared package with types and Zod schemas
- Set up Vite + React 19 client
- Set up Hono + Bun server
- Verify full-stack communication with `turbo dev`

## Relevant Files

**Reference:** Load `/developing-with-fearnstack` skill for patterns:
- `overview/quick-start.md` - Project setup
- `domains/runtime/bun-runtime.md` - Bun workspaces

### New Files

```
sandbox/raccoon-rocket-lab/
├── README.md
├── package.json                 # Workspace root + turbo scripts
├── turbo.json                   # Turborepo pipeline config
├── tsconfig.base.json           # Shared TS config
├── apps/
│   ├── client/                  # React + Vite frontend
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   ├── index.html
│   │   └── src/
│   │       ├── main.tsx
│   │       └── App.tsx
│   └── server/                  # Hono + Bun backend
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           └── index.ts
└── packages/
    └── shared/                  # Shared types + schemas
        ├── package.json
        ├── tsconfig.json
        └── src/
            ├── index.ts
            ├── types.ts
            └── schemas.ts
```

## Step by Step Tasks

### Task 1: Create Directory Structure
- Create `sandbox/raccoon-rocket-lab/` directory
- Create `apps/client/src/`, `apps/server/src/` directories
- Create `packages/shared/src/` directory

### Task 2: Initialize Root Workspace with Turborepo
- Create root `package.json`:
  ```json
  {
    "name": "raccoon-rocket-lab",
    "private": true,
    "workspaces": ["apps/*", "packages/*"],
    "scripts": {
      "dev": "turbo dev",
      "build": "turbo build",
      "test": "turbo test",
      "lint": "turbo lint",
      "clean": "turbo clean && rm -rf node_modules"
    },
    "devDependencies": {
      "turbo": "^2"
    },
    "packageManager": "bun@1.1.0"
  }
  ```

### Task 3: Configure Turborepo Pipeline
- Create `turbo.json`:
  ```json
  {
    "$schema": "https://turbo.build/schema.json",
    "tasks": {
      "build": {
        "dependsOn": ["^build"],
        "outputs": ["dist/**"]
      },
      "dev": {
        "cache": false,
        "persistent": true,
        "dependsOn": ["^build"]
      },
      "test": {
        "dependsOn": ["^build"],
        "outputs": []
      },
      "lint": {
        "dependsOn": ["^build"],
        "outputs": []
      },
      "clean": {
        "cache": false
      }
    }
  }
  ```
- Key: `^build` means "build dependencies first" (shared builds before client/server)

### Task 4: Create Base TypeScript Config
- Create `tsconfig.base.json`:
  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "module": "ESNext",
      "moduleResolution": "bundler",
      "strict": true,
      "esModuleInterop": true,
      "skipLibCheck": true,
      "declaration": true,
      "declarationMap": true,
      "sourceMap": true
    }
  }
  ```

### Task 5: Set Up Shared Package
- Create `packages/shared/package.json`:
  ```json
  {
    "name": "@raccoon-rocket-lab/shared",
    "version": "0.0.1",
    "type": "module",
    "main": "./dist/index.js",
    "types": "./dist/index.d.ts",
    "exports": {
      ".": {
        "import": "./dist/index.js",
        "types": "./dist/index.d.ts"
      }
    },
    "scripts": {
      "build": "tsc",
      "dev": "tsc --watch",
      "clean": "rm -rf dist"
    },
    "dependencies": {
      "zod": "^3"
    },
    "devDependencies": {
      "typescript": "^5"
    }
  }
  ```
- Create `packages/shared/tsconfig.json` extending base with `outDir: "dist"`
- Create `packages/shared/src/types.ts`:
  ```typescript
  export type NoseCone = 'pointed' | 'rounded' | 'blunt';

  export interface RocketDesign {
    finSize: number;      // 1-10 cm
    finCount: 3 | 4;
    fuelAmount: number;   // 10-50 g
    noseCone: NoseCone;
    bodyDiameter: number; // 2-5 cm
    parachuteSize: number; // 10-30 cm
  }

  export interface FlightResult {
    maxAltitude: number;
    stabilityRating: 'unstable' | 'stable' | 'overstable';
    landingSpeed: number;
    score: number;
  }

  export type FlightPhase =
    | 'DESIGN'
    | 'COUNTDOWN'
    | 'LAUNCH'
    | 'ASCENT'
    | 'APOGEE'
    | 'DESCENT'
    | 'LANDED';
  ```
- Create `packages/shared/src/schemas.ts` with Zod schemas
- Create `packages/shared/src/index.ts` re-exporting everything

### Task 6: Set Up Server Package
- Create `apps/server/package.json`:
  ```json
  {
    "name": "@raccoon-rocket-lab/server",
    "version": "0.0.1",
    "type": "module",
    "scripts": {
      "dev": "bun run --watch src/index.ts",
      "build": "bun build src/index.ts --outdir dist --target bun",
      "test": "bun test",
      "clean": "rm -rf dist"
    },
    "dependencies": {
      "@raccoon-rocket-lab/shared": "workspace:*",
      "hono": "^4"
    },
    "devDependencies": {
      "@types/bun": "latest",
      "typescript": "^5"
    }
  }
  ```
- Create `apps/server/tsconfig.json` extending base
- Create `apps/server/src/index.ts`:
  ```typescript
  import { Hono } from 'hono';
  import { cors } from 'hono/cors';
  import type { RocketDesign } from '@raccoon-rocket-lab/shared';

  const app = new Hono();

  app.use('/*', cors());

  app.get('/api/health', (c) => c.json({ status: 'ok' }));

  console.log('Server running at http://localhost:3001');

  export default {
    port: 3001,
    fetch: app.fetch,
  };
  ```

### Task 7: Set Up Client Package
- Create `apps/client/package.json`:
  ```json
  {
    "name": "@raccoon-rocket-lab/client",
    "version": "0.0.1",
    "type": "module",
    "scripts": {
      "dev": "vite",
      "build": "tsc && vite build",
      "preview": "vite preview",
      "test": "bun test",
      "test:e2e": "playwright test",
      "clean": "rm -rf dist"
    },
    "dependencies": {
      "@raccoon-rocket-lab/shared": "workspace:*",
      "react": "^19",
      "react-dom": "^19"
    },
    "devDependencies": {
      "@types/react": "^19",
      "@types/react-dom": "^19",
      "@vitejs/plugin-react": "^4",
      "typescript": "^5",
      "vite": "^6"
    }
  }
  ```
- Create `apps/client/tsconfig.json` extending base with React JSX settings
- Create `apps/client/vite.config.ts`:
  ```typescript
  import { defineConfig } from 'vite';
  import react from '@vitejs/plugin-react';

  export default defineConfig({
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': 'http://localhost:3001',
      },
    },
  });
  ```
- Create `apps/client/index.html` with root div
- Create `apps/client/src/main.tsx` with React 19 root render
- Create `apps/client/src/App.tsx`:
  ```typescript
  import { useEffect, useState } from 'react';
  import type { RocketDesign } from '@raccoon-rocket-lab/shared';

  export default function App() {
    const [status, setStatus] = useState<string>('loading...');

    useEffect(() => {
      fetch('/api/health')
        .then(r => r.json())
        .then(data => setStatus(data.status))
        .catch(() => setStatus('error'));
    }, []);

    return (
      <div>
        <h1>Raccoon Rocket Lab</h1>
        <p>API Status: {status}</p>
      </div>
    );
  }
  ```

### Task 8: Create README
- Document project purpose (workshop teaching vehicle)
- Document setup: `bun install`
- Document running: `bun dev` (uses Turbo to run all packages)
- Document build: `bun build` (builds in dependency order)
- Document test: `bun test`
- Explain the monorepo structure (apps/ vs packages/)

### Task 9: Install and Verify
- Run `bun install` from root
- Run `bun build` to build shared package first, then apps
- Run `bun dev` to start both client and server
- Verify client loads at localhost:5173
- Verify client can fetch from `/api/health`
- Verify shared types import correctly in both apps

## Validation Commands

```bash
# Install all dependencies
cd sandbox/raccoon-rocket-lab && bun install

# Build all packages (shared first due to turbo pipeline)
cd sandbox/raccoon-rocket-lab && bun build

# Verify shared package built
ls sandbox/raccoon-rocket-lab/packages/shared/dist/

# Type check all packages
cd sandbox/raccoon-rocket-lab && turbo lint 2>/dev/null || turbo build

# Start dev servers (both client and server)
cd sandbox/raccoon-rocket-lab && timeout 10 bun dev || true

# Verify turbo caching works (second build should be cached)
cd sandbox/raccoon-rocket-lab && bun build
# Should see "cache hit" messages
```

## Success Criteria

- [ ] `bun install` completes without errors
- [ ] `bun build` builds shared package first, then client and server
- [ ] `bun dev` starts both client (5173) and server (3001) concurrently
- [ ] Client displays "Raccoon Rocket Lab" heading
- [ ] Client successfully fetches `/api/health` and displays "ok"
- [ ] Shared types (`RocketDesign`, `FlightPhase`) import in both apps
- [ ] Turbo shows caching on repeated builds
- [ ] README documents the monorepo structure and commands

## Notes

- **Turborepo** handles build orchestration - `^build` ensures dependencies build first
- **apps/** contains deployable applications (client, server)
- **packages/** contains shared libraries (shared types/schemas)
- `workspace:*` protocol links local packages
- Turbo caches build outputs - subsequent builds are near-instant
- The `persistent: true` flag in dev task keeps watch processes running
- This structure scales to larger projects with more packages
