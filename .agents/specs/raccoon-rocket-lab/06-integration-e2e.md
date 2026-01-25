# Phase 6: Integration + E2E Testing

## Phase Description

Connect frontend to backend with Hono RPC, add Playwright E2E tests, and polish the application. This phase demonstrates end-to-end testing patterns - the second major workshop teaching moment.

## Phase Dependencies

- All previous phases (1-5)

## Phase Goals

- Connect client to server with Hono RPC
- Save designs and log flights to backend
- Write Playwright E2E tests for full user journeys
- Add final polish and documentation
- Verify all validation commands pass

## Relevant Files

**Reference:** Load `/developing-with-fearnstack` skill:
- `integration/frontend-backend.md` - Hono RPC patterns
- `domains/frontend/tanstack-query.md` - Data fetching

**Reference:** Load `/test-driving-with-ai` skill:
- `patterns/e2e-tests.md` - E2E testing patterns

### New Files

```
apps/client/
├── src/
│   └── lib/
│       └── api.ts             # Hono RPC client
├── tests/
│   └── e2e/
│       ├── rocket-lab.spec.ts # Playwright tests
│       └── playwright.config.ts
└── package.json               # Updated with Playwright
```

## Step by Step Tasks

### Task 1: Set Up Hono RPC Client
- Create `apps/client/src/lib/api.ts`
- Import Hono client helper
- Configure base URL (use Vite env or proxy)
- Export typed client for `/api/rockets` and `/api/flights`

### Task 2: Save Designs on Launch
- Update `useFlight` or create new hook
- Before starting flight animation, POST design to `/api/rockets`
- Store returned design ID in flight state
- Handle errors gracefully (show error, don't break flight)

### Task 3: Log Flight Results
- After flight completes, POST result to `/api/flights`
- Include design ID for linking
- Update Scoreboard to show "Saved!" indicator
- Handle errors gracefully

### Task 4: Install Playwright
- Add Playwright to client dev dependencies:
  ```bash
  cd client && bun add -d @playwright/test
  ```
- Create `apps/client/playwright.config.ts`
- Configure base URL to dev server
- Add `test:e2e` script to package.json

### Task 5: Write E2E Test - Slider Interaction
```typescript
// rocket-lab.spec.ts
import { test, expect } from '@playwright/test';

test('can adjust fin size slider', async ({ page }) => {
  await page.goto('/');

  // Find fin size slider
  const slider = page.getByRole('slider', { name: /fin size/i });
  await expect(slider).toBeVisible();

  // Adjust slider
  await slider.fill('8');

  // Verify value updated
  await expect(page.getByText('8 cm')).toBeVisible();
});
```

### Task 6: Write E2E Test - Stability Indicator
```typescript
test('stability indicator reflects design', async ({ page }) => {
  await page.goto('/');

  // Set tiny fins (unstable)
  const finSlider = page.getByRole('slider', { name: /fin size/i });
  await finSlider.fill('1');

  // Verify unstable indicator
  await expect(page.getByText(/unstable/i)).toBeVisible();

  // Set large fins (stable)
  await finSlider.fill('6');

  // Verify stable indicator
  await expect(page.getByText(/stable/i)).toBeVisible();
});
```

### Task 7: Write E2E Test - Launch Flow
```typescript
test('full launch sequence completes', async ({ page }) => {
  await page.goto('/');

  // Ensure stable design (default should be stable)
  await expect(page.getByRole('button', { name: /launch/i })).toBeEnabled();

  // Click launch
  await page.getByRole('button', { name: /launch/i }).click();

  // Wait for countdown
  await expect(page.getByText(/3/)).toBeVisible();

  // Wait for flight to complete (may need longer timeout)
  await expect(page.getByText(/score/i)).toBeVisible({ timeout: 15000 });

  // Verify scoreboard appears
  await expect(page.getByRole('button', { name: /design again/i })).toBeVisible();
});
```

### Task 8: Write E2E Test - Design Again Flow
```typescript
test('design again returns to designer', async ({ page }) => {
  await page.goto('/');

  // Complete a flight
  await page.getByRole('button', { name: /launch/i }).click();
  await expect(page.getByText(/score/i)).toBeVisible({ timeout: 15000 });

  // Click design again
  await page.getByRole('button', { name: /design again/i }).click();

  // Verify back at designer
  await expect(page.getByRole('slider', { name: /fin size/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /launch/i })).toBeVisible();
});
```

### Task 9: Write E2E Test - Unstable Launch Prevention
```typescript
test('cannot launch unstable rocket', async ({ page }) => {
  await page.goto('/');

  // Make design unstable
  const finSlider = page.getByRole('slider', { name: /fin size/i });
  await finSlider.fill('1');

  // Verify launch button disabled
  await expect(page.getByRole('button', { name: /launch/i })).toBeDisabled();
});
```

### Task 10: Run and Fix E2E Tests
- Start dev server: `bun dev`
- Run Playwright: `bun run test:e2e`
- Fix any failing tests
- Ensure all 5 E2E tests pass

### Task 11: Add Raccoon Polish
- Add raccoon mascot image to header (can be simple SVG or emoji)
- Add "Raccoon Rocket Lab" title styling
- Add brief instructions text
- Ensure the app feels fun and complete

### Task 12: Finalize Documentation
- Update README with:
  - Project description
  - Setup instructions (`bun install`)
  - Run instructions (`bun dev`)
  - Test instructions (`bun test`, `bun run test:e2e`)
  - Workshop context explanation
- Ensure all scripts in package.json work

### Task 13: Final Validation
- Run ALL validation commands from original spec
- Fix any remaining issues
- Verify full user journey works

## Validation Commands

```bash
# Install dependencies
cd sandbox/raccoon-rocket-lab && bun install

# Run shared tests
cd sandbox/raccoon-rocket-lab/packages/shared && bun test

# Run server tests
cd sandbox/raccoon-rocket-lab/apps/server && bun test

# Run client unit tests
cd sandbox/raccoon-rocket-lab/client && bun test

# Build client
cd sandbox/raccoon-rocket-lab/client && bun run build

# Run E2E tests (requires dev server running)
cd sandbox/raccoon-rocket-lab && bun dev &
sleep 5
cd sandbox/raccoon-rocket-lab/client && bun run test:e2e
```

## Success Criteria

- [ ] Designs are saved to backend on launch
- [ ] Flight results are logged to backend
- [ ] At least 5 Playwright E2E tests pass
- [ ] All unit tests still pass
- [ ] Full user journey works: design → launch → results → design again
- [ ] README is complete and accurate
- [ ] App has raccoon branding/personality
- [ ] All validation commands pass

## Notes

- **This is the E2E testing demonstration phase** - show Playwright patterns
- E2E tests should be readable and demonstrate user journeys
- Use accessible selectors (role, label) not implementation details
- Keep backend integration simple - errors shouldn't break the UI
- The raccoon theming is fun polish, not critical functionality
- After this phase, the app is workshop-ready
