# Phase 3: Physics Engine (TDD Focus)

## Phase Description

Build the rocket physics engine using **strict TDD methodology**. This phase is the primary demonstration of test-driven development - every function is tested BEFORE implementation.

This is where the workshop's TDD teaching happens. Follow the Red-Green-Refactor cycle explicitly.

## Phase Dependencies

- Phase 1: Foundation (shared types)

## Phase Goals

- Implement physics calculations as pure functions
- Write tests FIRST, then implement to pass
- Demonstrate boundary value testing
- Achieve high test coverage with meaningful assertions
- Show how pure functions make TDD natural

## Relevant Files

**Reference:** Load `/test-driving-with-ai` skill for TDD patterns

### New Files

```
apps/client/
├── src/
│   └── lib/
│       ├── physics.ts         # Thrust, drag, trajectory
│       ├── stability.ts       # CG, CP, stability margin
│       └── scoring.ts         # Flight scoring
└── tests/
    └── unit/
        ├── physics.test.ts
        ├── stability.test.ts
        └── scoring.test.ts
```

## Step by Step Tasks

**IMPORTANT:** For each function, write the test FIRST, watch it fail, THEN implement.

### Task 1: Set Up Test Infrastructure
- Create `apps/client/tests/unit/` directory
- Configure Bun test runner in client package
- Add test script to `apps/client/package.json`: `"test": "bun test"`
- Create empty test files

### Task 2: TDD - calculateThrust()

**RED:** Write failing test first:
```typescript
// physics.test.ts
import { describe, test, expect } from 'bun:test';
import { calculateThrust } from '../../src/lib/physics';

describe('calculateThrust', () => {
  test('returns 0 for 0 fuel', () => {
    expect(calculateThrust(0)).toBe(0);
  });

  test('returns positive thrust for positive fuel', () => {
    expect(calculateThrust(30)).toBeGreaterThan(0);
  });

  test('thrust increases with fuel amount', () => {
    expect(calculateThrust(50)).toBeGreaterThan(calculateThrust(30));
  });

  test('returns thrust curve array over time', () => {
    const curve = calculateThrust(30);
    expect(Array.isArray(curve)).toBe(true);
    expect(curve.length).toBeGreaterThan(0);
  });
});
```

**GREEN:** Implement `calculateThrust(fuelAmount)` in `physics.ts` to pass tests.

**REFACTOR:** Clean up implementation if needed.

### Task 3: TDD - calculateDrag()

**RED:** Write failing tests:
```typescript
describe('calculateDrag', () => {
  test('returns 0 for 0 velocity', () => {
    expect(calculateDrag(0, 'pointed', 3)).toBe(0);
  });

  test('pointed nose has less drag than blunt', () => {
    const pointed = calculateDrag(50, 'pointed', 3);
    const blunt = calculateDrag(50, 'blunt', 3);
    expect(pointed).toBeLessThan(blunt);
  });

  test('larger diameter increases drag', () => {
    const thin = calculateDrag(50, 'pointed', 2);
    const wide = calculateDrag(50, 'pointed', 5);
    expect(wide).toBeGreaterThan(thin);
  });

  test('drag increases with velocity squared', () => {
    const slow = calculateDrag(10, 'pointed', 3);
    const fast = calculateDrag(20, 'pointed', 3);
    // 2x velocity should be ~4x drag
    expect(fast / slow).toBeCloseTo(4, 0);
  });
});
```

**GREEN:** Implement `calculateDrag(velocity, noseCone, bodyDiameter)`.

### Task 4: TDD - calculateStabilityMargin()

**RED:** Write failing tests:
```typescript
// stability.test.ts
describe('calculateStabilityMargin', () => {
  test('tiny fins produce low margin (unstable)', () => {
    const margin = calculateStabilityMargin(1, 3, 3);
    expect(margin).toBeLessThan(1);
  });

  test('medium fins produce stable margin', () => {
    const margin = calculateStabilityMargin(5, 4, 3);
    expect(margin).toBeGreaterThanOrEqual(1);
    expect(margin).toBeLessThanOrEqual(2);
  });

  test('huge fins produce high margin (overstable)', () => {
    const margin = calculateStabilityMargin(10, 4, 2);
    expect(margin).toBeGreaterThan(2);
  });

  test('more fins increase stability', () => {
    const three = calculateStabilityMargin(5, 3, 3);
    const four = calculateStabilityMargin(5, 4, 3);
    expect(four).toBeGreaterThan(three);
  });
});
```

**GREEN:** Implement `calculateStabilityMargin(finSize, finCount, bodyDiameter)`.

### Task 5: TDD - getStabilityRating()

**RED:** Write failing tests:
```typescript
describe('getStabilityRating', () => {
  test('margin < 1 returns unstable', () => {
    expect(getStabilityRating(0.5)).toBe('unstable');
  });

  test('margin 1-2 returns stable', () => {
    expect(getStabilityRating(1.5)).toBe('stable');
  });

  test('margin > 2 returns overstable', () => {
    expect(getStabilityRating(2.5)).toBe('overstable');
  });

  test('boundary: exactly 1 is stable', () => {
    expect(getStabilityRating(1)).toBe('stable');
  });

  test('boundary: exactly 2 is stable', () => {
    expect(getStabilityRating(2)).toBe('stable');
  });
});
```

**GREEN:** Implement `getStabilityRating(margin)`.

### Task 6: TDD - simulateFlight()

**RED:** Write failing tests:
```typescript
describe('simulateFlight', () => {
  const stableDesign: RocketDesign = {
    finSize: 5,
    finCount: 4,
    fuelAmount: 30,
    noseCone: 'pointed',
    bodyDiameter: 3,
    parachuteSize: 20,
  };

  test('returns array of positions', () => {
    const flight = simulateFlight(stableDesign);
    expect(Array.isArray(flight)).toBe(true);
    expect(flight.length).toBeGreaterThan(10);
  });

  test('starts at ground level', () => {
    const flight = simulateFlight(stableDesign);
    expect(flight[0].altitude).toBe(0);
  });

  test('reaches positive altitude', () => {
    const flight = simulateFlight(stableDesign);
    const maxAlt = Math.max(...flight.map(p => p.altitude));
    expect(maxAlt).toBeGreaterThan(0);
  });

  test('returns to ground', () => {
    const flight = simulateFlight(stableDesign);
    const lastAlt = flight[flight.length - 1].altitude;
    expect(lastAlt).toBe(0);
  });

  test('more fuel = higher altitude', () => {
    const lowFuel = simulateFlight({ ...stableDesign, fuelAmount: 15 });
    const highFuel = simulateFlight({ ...stableDesign, fuelAmount: 45 });
    const maxLow = Math.max(...lowFuel.map(p => p.altitude));
    const maxHigh = Math.max(...highFuel.map(p => p.altitude));
    expect(maxHigh).toBeGreaterThan(maxLow);
  });
});
```

**GREEN:** Implement `simulateFlight(design)`.

### Task 7: TDD - calculateScore()

**RED:** Write failing tests:
```typescript
// scoring.test.ts
describe('calculateScore', () => {
  test('higher altitude = higher score', () => {
    const low = calculateScore(50, 'stable', 5);
    const high = calculateScore(100, 'stable', 5);
    expect(high).toBeGreaterThan(low);
  });

  test('stable flight gets bonus', () => {
    const unstable = calculateScore(100, 'unstable', 5);
    const stable = calculateScore(100, 'stable', 5);
    expect(stable).toBeGreaterThan(unstable);
  });

  test('soft landing (slow) scores better', () => {
    const crash = calculateScore(100, 'stable', 20);
    const soft = calculateScore(100, 'stable', 3);
    expect(soft).toBeGreaterThan(crash);
  });

  test('returns 0 for crashed flight', () => {
    const score = calculateScore(100, 'unstable', 50); // fast landing = crash
    expect(score).toBe(0);
  });
});
```

**GREEN:** Implement `calculateScore(altitude, stability, landingSpeed)`.

### Task 8: Verify All Tests Pass
- Run full test suite
- Ensure no tests are skipped
- Review test coverage mentally - are edge cases covered?

## Validation Commands

```bash
# Run all physics tests
cd sandbox/raccoon-rocket-lab/apps/client && bun test

# Verify specific test files
cd sandbox/raccoon-rocket-lab/apps/client && bun test tests/unit/physics.test.ts
cd sandbox/raccoon-rocket-lab/apps/client && bun test tests/unit/stability.test.ts
cd sandbox/raccoon-rocket-lab/apps/client && bun test tests/unit/scoring.test.ts
```

## Success Criteria

- [ ] At least 20 unit tests written
- [ ] All tests pass with `bun test`
- [ ] Tests were written BEFORE implementations (TDD)
- [ ] Boundary cases tested (0, min, max, edges)
- [ ] Physics functions are pure (no side effects)
- [ ] Functions use shared types from `@raccoon-rocket-lab/shared`

## Notes

- **This is the TDD demonstration phase** - emphasize Red-Green-Refactor
- Physics don't need to be NASA-accurate, just testable and intuitive
- Pure functions (input → output, no side effects) make testing trivial
- Consider adding property-based tests as a workshop extension
- Tests should be readable - they document expected behavior
