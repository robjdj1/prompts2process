# Phase 2: Backend API

## Phase Description

Build the Hono API routes with Zod validation for saving rocket designs and logging flight results. Write API tests to verify validation and response shapes.

## Phase Dependencies

- Phase 1: Foundation (monorepo structure, shared types)

## Phase Goals

- Create `/api/rockets` routes for saving/loading designs
- Create `/api/flights` routes for logging results
- Add Zod validation middleware
- Write API tests with Bun test runner
- Demonstrate type-safe API patterns

## Relevant Files

**Reference:** Load `/developing-with-fearnstack` skill:
- `domains/backend/hono-fundamentals.md` - Hono patterns
- `domains/validation/zod-fundamentals.md` - Zod validation

### New Files

```
apps/server/
├── src/
│   ├── index.ts              # Updated with routes
│   ├── routes/
│   │   ├── rockets.ts        # Rocket design CRUD
│   │   └── flights.ts        # Flight logging
│   └── schemas/
│       └── rocket.ts         # Server-side Zod schemas
└── tests/
    └── rockets.test.ts       # API tests
```

## Step by Step Tasks

### Task 1: Create Route Files Structure
- Create `apps/server/src/routes/` directory
- Create `apps/server/src/schemas/` directory
- Create `apps/server/tests/` directory

### Task 2: Implement Rocket Schemas
- Create `apps/server/src/schemas/rocket.ts`
- Import shared Zod schemas from `@raccoon-rocket-lab/shared`
- Add any server-specific validation (e.g., ID generation)

### Task 3: Implement Rockets Routes
- Create `apps/server/src/routes/rockets.ts`
- `POST /api/rockets` - Save a new rocket design (returns ID)
- `GET /api/rockets/:id` - Get a saved design
- `GET /api/rockets` - List recent designs (last 10)
- Use Zod validator middleware for POST body
- Store designs in memory (Map) for simplicity

### Task 4: Implement Flights Routes
- Create `apps/server/src/routes/flights.ts`
- `POST /api/flights` - Log a flight result
- `GET /api/flights` - List recent flights (last 10)
- Validate flight result shape with Zod
- Store results in memory

### Task 5: Wire Routes to Main App
- Update `apps/server/src/index.ts` to import and mount routes
- Add routes under `/api/rockets` and `/api/flights`
- Verify server starts without errors

### Task 6: Write API Tests
- Create `apps/server/tests/rockets.test.ts`
- Test: POST valid design returns 201 with ID
- Test: POST invalid design returns 400 with error
- Test: GET existing design returns design
- Test: GET non-existent design returns 404
- Test: POST flight result stores correctly

### Task 7: Add Test Script
- Update `apps/server/package.json` with test script: `"test": "bun test"`
- Verify tests run and pass

## Validation Commands

```bash
# Run API tests
cd sandbox/raccoon-rocket-lab/apps/server && bun test

# Or use turbo from root
cd sandbox/raccoon-rocket-lab && bun test --filter=@raccoon-rocket-lab/server

# Verify server still starts
cd sandbox/raccoon-rocket-lab/apps/server && timeout 5 bun run dev || true

# Manual API test (optional)
# curl -X POST http://localhost:3001/api/rockets \
#   -H "Content-Type: application/json" \
#   -d '{"finSize":5,"finCount":4,"fuelAmount":30,"noseCone":"pointed","bodyDiameter":3,"parachuteSize":20}'
```

## Success Criteria

- [ ] `bun test` passes in server package (at least 5 tests)
- [ ] POST `/api/rockets` with valid body returns 201
- [ ] POST `/api/rockets` with invalid body returns 400 with Zod errors
- [ ] GET `/api/rockets/:id` returns saved design
- [ ] POST `/api/flights` accepts flight results
- [ ] All routes use Zod validation

## Notes

- In-memory storage is fine for workshop demo - no persistence needed
- Zod errors should return useful messages for debugging
- Keep routes simple - this is a teaching example, not production
- Tests demonstrate how to test Hono routes with Bun
