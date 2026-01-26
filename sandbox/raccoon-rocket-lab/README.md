# Raccoon Rocket Lab

A workshop teaching vehicle demonstrating realistic full-stack monorepo patterns using modern TypeScript tooling.

## Stack

- **Runtime**: Bun
- **Build**: Turborepo
- **Client**: React 19 + Vite
- **Server**: Hono
- **Validation**: Zod

## Quick Start

```bash
# Install dependencies
bun install

# Start development servers
bun run dev

# Build all packages
bun run build

# Run tests
bun run test
```

## Project Structure

```
raccoon-rocket-lab/
├── apps/
│   ├── client/          # React 19 + Vite frontend
│   │   └── src/
│   │       ├── main.tsx
│   │       └── App.tsx
│   └── server/          # Hono + Bun backend
│       └── src/
│           └── index.ts
├── packages/
│   └── shared/          # Shared types and schemas
│       └── src/
│           ├── types.ts
│           └── schemas.ts
├── package.json         # Root workspace config
├── turbo.json           # Turborepo pipeline
└── tsconfig.base.json   # Shared TypeScript config
```

## Development

The monorepo uses Bun workspaces with Turborepo for task orchestration.

### Ports

- **Client**: http://localhost:35806
- **Server**: http://localhost:35800

### Key Commands

| Command | Description |
|---------|-------------|
| `bun run dev` | Start all development servers |
| `bun run build` | Build all packages (shared first, then apps) |
| `bun run test` | Run tests across all packages |
| `bun run clean` | Remove all build artifacts |

### Workspace Dependencies

The `workspace:*` protocol links local packages:

```json
{
  "dependencies": {
    "@raccoon-rocket-lab/shared": "workspace:*"
  }
}
```

### Turbo Pipeline

The `^build` dependency ensures packages build in correct order:

1. `packages/shared` builds first
2. `apps/client` and `apps/server` build after shared

## API Endpoints

### Health Check

```bash
curl http://localhost:35800/api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "0.1.0"
}
```

## Workshop Purpose

This project demonstrates:

- Bun workspaces for monorepo management
- Turborepo for build orchestration and caching
- Shared types between frontend and backend
- Zod schemas for runtime validation
- Vite proxy configuration for API requests
- Hono server patterns with Bun runtime
