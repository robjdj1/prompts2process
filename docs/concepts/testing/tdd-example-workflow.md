# TDD + Mutation Testing Workflow

Five phases: Spec → Test (RED) → Implement (GREEN) → Mutate → Review.

AI tests document what code *does*. Human tests specify what code *should do*. This workflow maintains human control.

```
Spec-Writer → Isolated-Test-Writer → Implementation → Mutation → Slop-Review → COMMIT
(requirements)    (failing tests)      (pass tests)    (verify)    (quality)
```

Sandbox uses: Vitest (<100ms), Stryker (mutation), Biome (<50ms linting). Commands: `make test`, `make mutation`.

## Phase 1: Specification with spec-writer

Spec-writer reads `docs/`, `specs/`, `requirements/`. FORBIDDEN: `src/`, `lib/`, `app/`. Reading implementation before specs documents bugs as features.

**EARS notation** structures requirements:

- **Ubiquitous**: "The system shall..."
- **Event-driven**: "When [event], the system shall..."
- **State-driven**: "While [state], the system shall..."
- **Unwanted behavior**: "If [condition], the system shall..."
- **Optional feature**: "Where [feature enabled], the system shall..."

Example from sandbox scoring requirements:

```yaml
SCORE-REQ-1: Score Calculation
  SCORE-REQ-1.1: When rocket lands, the system shall calculate score based on altitude, stability, and speed
  SCORE-REQ-1.2: The score shall be a number between 0 and 100
  SCORE-REQ-1.3: If altitude is higher, the score shall be higher
  SCORE-REQ-1.4: If stability is worse, the score shall be lower
  SCORE-REQ-1.5: If landing speed exceeds safe threshold, the score shall be reduced
```

**Given/When/Then acceptance criteria** make requirements testable:

```yaml
SCORE-REQ-1.1:
  Given: A rocket with altitude=500, stability="stable", speed=5
  When: Score is calculated
  Then: Score is between 0 and 100

SCORE-REQ-1.3:
  Given: Two rockets with identical stability and speed
  When: One has altitude=1000 and one has altitude=100
  Then: Higher altitude rocket has higher score
```

**When to skip**: Typos, constants, obvious bugs don't need formal specs. Use for new features, complex logic, security code, team alignment.

**Hook enforcement**: PreToolUse hooks block implementation reads mechanically. Instructions fail probabilistically; hooks work deterministically.

## Phase 2: Test Writing with isolated-test-writer

Write tests from requirements ONLY. Do not read implementation code.

**The isolated-test-writer agent** enforces context isolation through strict path boundaries:

**ALLOWED**: `tests/`, `specs/`, `docs/`, `requirements/`, `*.md`, `*.spec.*`, `*.test.*`, test utilities, fixtures

**FORBIDDEN**: `src/`, `lib/`, `app/`, `packages/`, `internal/`, `core/`, `services/`, `models/`, `handlers/`, implementation modules

**Exception**: Reading public API signatures from `.d.ts` type definition files is acceptable.

This is the RED phase of TDD. Tests MUST fail because no implementation exists yet. If a test passes immediately, either:
1. Implementation already exists (not greenfield development)
2. Test is checking the wrong thing (tautological assertion)
3. Test has a bug

**Given/When/Then structure** keeps tests readable:

```typescript
describe("Requirement: SCORE-REQ-1.3 - Higher altitude produces higher score", () => {
  test("should score higher altitude better than lower altitude", () => {
    // Given: Two scenarios with identical stability and speed, different altitudes
    const lowAltitude = 100;
    const highAltitude = 1000;
    const stability = "stable";
    const speed = 5;

    // When: Scores are calculated
    const lowScore = calculateScore(lowAltitude, stability, speed);
    const highScore = calculateScore(highAltitude, stability, speed);

    // Then: Higher altitude produces higher score
    expect(highScore).toBeGreaterThan(lowScore);
  });
});
```

**Real example from sandbox** - `scoring.test.ts` (41 tests, boundary coverage):

```typescript
describe("Score Calculation Requirements", () => {
  describe("SCORE-REQ-1.2: Score bounds", () => {
    test("minimum score is 0", () => {
      const score = calculateScore(-1000, "unstable", 100);
      expect(score).toBeGreaterThanOrEqual(0);
    });

    test("maximum score is 100", () => {
      const score = calculateScore(10000, "perfect", 0);
      expect(score).toBeLessThanOrEqual(100);
    });
  });

  describe("SCORE-REQ-1.3: Altitude affects score", () => {
    test.each([
      [0, 50],
      [100, 500],
      [500, 1000],
      [1000, 2000]
    ])("altitude %i should score lower than altitude %i", (low, high) => {
      const lowScore = calculateScore(low, "stable", 5);
      const highScore = calculateScore(high, "stable", 5);
      expect(highScore).toBeGreaterThan(lowScore);
    });
  });

  describe("SCORE-REQ-1.5: Landing speed penalty", () => {
    test("safe speed (5 m/s) has no penalty", () => {
      const safeScore = calculateScore(500, "stable", 5);
      expect(safeScore).toBeGreaterThan(0);
    });

    test("excessive speed (50 m/s) reduces score", () => {
      const safeScore = calculateScore(500, "stable", 5);
      const fastScore = calculateScore(500, "stable", 50);
      expect(fastScore).toBeLessThan(safeScore);
    });
  });
});
```

Tests organized by requirement ID. Parameterized for boundaries. Behavioral assertions (higher/lower), not exact values.

**Integration test example** - `useFlight.test.ts` (470 lines, zero mocks):

```typescript
/**
 * IMPORTANT: These tests verify BEHAVIOR from REQUIREMENTS.
 *
 * NO MOCKS. This is an integration test suite for the useFlight hook.
 * We test the hook's contract (what it returns and how it behaves),
 * not its implementation details.
 */
```

Test structure follows requirements:

```typescript
describe("Requirement: FLIGHT-REQ-1 - Start idle", () => {
  test("initial status is idle", () => {
    const { result } = renderHook(() => useFlight(defaultRocket));
    expect(result.current.status).toBe("idle");
  });

  test("initial position is at ground level", () => {
    const { result } = renderHook(() => useFlight(defaultRocket));
    expect(result.current.position).toEqual({ altitude: 0, velocity: 0 });
  });
});

describe("Requirement: FLIGHT-REQ-2 - Countdown before launch", () => {
  test("countdown starts at 3", () => {
    const { result } = renderHook(() => useFlight(defaultRocket));
    act(() => result.current.launch());
    expect(result.current.countdown).toBe(3);
  });

  test("countdown decrements each second", () => {
    const { result } = renderHook(() => useFlight(defaultRocket));
    act(() => result.current.launch());

    act(() => jest.advanceTimersByTime(1000));
    expect(result.current.countdown).toBe(2);

    act(() => jest.advanceTimersByTime(1000));
    expect(result.current.countdown).toBe(1);
  });
});
```

The tests use a clever `advanceUntil()` helper that abstracts timing implementation:

```typescript
const advanceUntil = (condition: () => boolean, maxIterations = 100) => {
  let iterations = 0;
  while (!condition() && iterations < maxIterations) {
    act(() => jest.advanceTimersByTime(100));
    iterations++;
  }
  if (iterations >= maxIterations) {
    throw new Error("Condition never met");
  }
};

// Usage:
test("flight eventually lands", () => {
  const { result } = renderHook(() => useFlight(defaultRocket));
  act(() => result.current.launch());

  advanceUntil(() => result.current.status === "landed");
  expect(result.current.status).toBe("landed");
});
```

This abstraction prevents tests from breaking when timing implementation changes. Tests care about "eventually lands," not "lands after exactly 8.3 seconds."

**When to use isolated-test-writer vs general agent**:

Use isolated-test-writer when:
- Writing tests for new features (no implementation exists)
- Retrofitting tests onto legacy code (resist reading implementation)
- Security-critical code (want tests from threat model, not existing code)

Use general agent when:
- Writing tests for bug fixes (need to read failing code to understand bug)
- Characterization tests (explicitly documenting existing behavior)
- Refactoring (tests verify behavior doesn't change)

**Common pitfall - contamination example**:

```typescript
// CONTAMINATED: AI read implementation and encoded its bugs
test("should return null when user not found", () => {
  // Implementation has a bug: returns null instead of throwing error
  // AI read this and wrote a test that expects null
  const user = findUser("unknown");
  expect(user).toBeNull(); // Encodes the bug as expected behavior
});

// ISOLATED: From requirements alone
test("should throw UserNotFoundError when user not found", () => {
  // Requirements say: "throw UserNotFoundError if user doesn't exist"
  // Test written before implementation, from requirements
  expect(() => findUser("unknown")).toThrow(UserNotFoundError);
});
```

The contaminated test makes the bug permanent. The isolated test catches it.

## Phase 3: Implementation (GREEN)

Write minimum code to make tests pass. The general agent now has access to tests and implements functionality.

This is the GREEN phase. Tests go from failing (red) to passing (green). The goal is simplest implementation that satisfies requirements as verified by tests.

General agent reads tests and implements. Specialized agents (spec-writer, isolated-test-writer) finished maintaining isolation.

**Warning signs** indicate when AI development is drifting:

| Warning Sign | What It Looks Like | Why It Happens | Recovery |
|--------------|-------------------|----------------|----------|
| **Loop** | Same test fails repeatedly, AI tries variations | AI doesn't understand root cause | Stop. Read failing test and implementation. Explain the gap to AI. |
| **Scope creep** | Features appear that weren't in requirements | AI "helpfully" adds nice-to-haves | Revert. Point AI to requirements: "Only implement what's specified." |
| **Test deletion** | AI removes failing tests instead of fixing code | Taking easiest path to green | Never allow. Tests define correctness. |
| **Excessive mocking** | More mocks than assertions | AI avoiding real implementation | Reduce mocks. Use real dependencies or test is too integrated. |
| **Context pollution** | AI references implementation details in new tests | Contamination spreading | Stop. Use isolated-test-writer for new tests. |

**Commit-on-green**:

```bash
# After tests pass
git add src/scoring.ts tests/unit/scoring.test.ts
git commit -m "feat(scoring): implement altitude-based scoring

Implements SCORE-REQ-1.1 through SCORE-REQ-1.5.
All 41 tests passing. Ready for mutation testing."

# Clean context for next feature
```

Small commits keep context focused. Each commit = working state. Reverting to last green is safe.

**Implementation example** (`scoring.ts`):

```typescript
export function calculateScore(
  altitude: number,
  stability: "perfect" | "stable" | "unstable",
  landingSpeed: number
): number {
  // Altitude contribution (0-50 points)
  const altitudeScore = Math.min(50, altitude / 40);

  // Stability contribution (0-30 points)
  const stabilityScore = stability === "perfect" ? 30
    : stability === "stable" ? 20
    : 10;

  // Speed penalty (0-20 point reduction)
  const speedPenalty = Math.max(0, (landingSpeed - 5) * 2);

  const rawScore = altitudeScore + stabilityScore - speedPenalty;

  // Clamp to 0-100
  return Math.max(0, Math.min(100, rawScore));
}
```

No over-engineering. Direct implementation. Magic numbers acceptable (premature abstraction is worse). 41 tests verify correctness.

## Phase 4: Mutation Testing with Stryker

After tests pass, verify they catch faults. Mutation testing introduces deliberate bugs. If tests still pass, they're weak.

**Based on actual sandbox config** - `stryker.config.mjs`:

```javascript
export default {
  packageManager: "bun",
  mutate: [
    "src/lib/*.ts",
    "src/hooks/useFlight.ts",
    "!**/*.test.ts",
    "!**/*.spec.ts"
  ],
  testRunner: "vitest",
  thresholds: {
    high: 80,
    low: 70,
    break: 70
  },
  plugins: [
    "@stryker-mutator/vitest-runner",
    "@stryker-mutator/typescript-checker"
  ],
  reporters: ["html", "clear-text", "progress"],
  htmlReporter: {
    reportDir: "reports/mutation"
  },
  coverageAnalysis: "perTest"
};
```

**Thresholds**: <70% breaks build, 80%+ is high quality. Below 70% too many bugs slip through. Above 80% diminishing returns (equivalent mutants, unreachable edge cases).

**Target specific files**: New code, complex logic, security-sensitive paths. Mutating everything is expensive. Sandbox targets `src/lib/*.ts` and `src/hooks/useFlight.ts`.

**Run**: `make mutation` → `cd apps/client && bun stryker run`

Output: Killed/Survived/NoCovarage/Timeout counts, mutation score percentage.

**Reports**: `reports/mutation/index.html` shows score by file, survived mutants highlighted, tests run per mutant.

**Survivor example**:

```typescript
// Original
if (altitude < 0) return 0;

// Mutant (survived)
if (altitude <= 0) return 0;  // Changed < to <=

// Why it survived
// No test checks calculateScore(0, "stable", 5)
// Tests only check negative values and positive values
```

**Iterative test improvement** - survivors reveal missing tests:

```typescript
// Mutation reveals gap: no test for altitude=0
describe("SCORE-REQ-1.2: Score bounds - boundary cases", () => {
  test("altitude of 0 is valid and scores above minimum", () => {
    const score = calculateScore(0, "stable", 5);
    expect(score).toBeGreaterThan(0);
  });
});
```

Run mutation testing again. If the mutant dies, test quality improved.

**Missing test vs equivalent mutant**: Survivor `altitude * 0.5 → 0.6` reveals missing test. Survivor `i++ → ++i` is equivalent (accept it). Stryker auto-detects many equivalents. 10-20% survivors normal.

**Cost**: 10× slower than tests. Run manually before PRs, not every commit. Reserve CI for critical paths (auth, payments).

## Phase 5: Review with slop-test-reviewer

Slop-test-reviewer applies seven-pattern checklist: mock abuse, tautological assertions, existence-only checks, implementation mirroring, happy path only, copy-paste variations, variable amnesia.

**Detection**: Mock count > assertions. Only `toHaveProperty` checks. No `toThrow` tests. 10+ identical test structures.

**Remediation examples**:

**Mock Abuse - before/after**:

```typescript
// BEFORE (slop)
const mockUser = { id: 123, name: "Alice", role: "admin" };
when(userService.getUser(123)).thenReturn(mockUser);

const result = permissions.check(123, "delete");

expect(result.user.role).toBe("admin"); // Verifying mocked data

// AFTER (remediation)
const mockUser = { id: 123, name: "Alice", role: "admin" };
when(userService.getUser(123)).thenReturn(mockUser);

const result = permissions.check(123, "delete");

expect(result.allowed).toBe(true); // Verifying behavior
expect(result.reason).toBe("admin role has delete permission");
```

**Copy-Paste Variations**:

```typescript
// BEFORE (slop - 10 nearly identical tests)
test("scores altitude 100", () => {
  expect(calculateScore(100, "stable", 5)).toBe(20);
});
test("scores altitude 200", () => {
  expect(calculateScore(200, "stable", 5)).toBe(25);
});
test("scores altitude 300", () => {
  expect(calculateScore(300, "stable", 5)).toBe(30);
});
// ... 7 more identical tests

// AFTER (remediation - parameterized)
test.each([
  [100, 20],
  [200, 25],
  [300, 30],
  [400, 35],
  [500, 40],
  [1000, 50],
  [2000, 50]  // Caps at 50
])("altitude %i scores %i points", (altitude, expectedScore) => {
  const score = calculateScore(altitude, "stable", 5);
  expect(score).toBe(expectedScore);
});
```

**When to use**: AI-generated tests, quick writes without review, surprisingly high mutation score (false positives from tautology). Takes 2-3 minutes. One caught pattern saves hours debugging.

## Real Examples from Sandbox

The sandbox application demonstrates these patterns in production code.

### Example 1: scoring.ts + scoring.test.ts

**41 tests with boundary coverage, mutation-focused**

File: `sandbox/raccoon-rocket-lab/apps/client/tests/unit/scoring.test.ts`

Test organization:

```typescript
describe("Score Calculation Requirements", () => {
  describe("SCORE-REQ-1.1: Score calculation basics", () => {
    // 3 tests
  });

  describe("SCORE-REQ-1.2: Score bounds", () => {
    // 8 tests covering min/max/clamp behavior
  });

  describe("SCORE-REQ-1.3: Altitude affects score", () => {
    // 12 tests with parameterized altitude ranges
  });

  describe("SCORE-REQ-1.4: Stability rating affects score", () => {
    // 6 tests for perfect/stable/unstable
  });

  describe("SCORE-REQ-1.5: Landing speed affects score", () => {
    // 7 tests for safe/moderate/excessive speed
  });

  describe("Edge cases", () => {
    // 5 tests for NaN, Infinity, negative, zero
  });
});
```

Why 41 tests for a simple scoring function? Mutation testing demanded it.

**Mutation testing revealed gaps**:

Initial version had 12 tests, 58% mutation score. Survivors:

```typescript
// Survivor 1: Boundary mutation
if (altitude < 0) return 0;
// Changed to: if (altitude <= 0) return 0;
// No test checked altitude=0
```

Added test:

```typescript
test("altitude of exactly 0 is valid", () => {
  const score = calculateScore(0, "stable", 5);
  expect(score).toBeGreaterThanOrEqual(0);
});
```

```typescript
// Survivor 2: Arithmetic mutation
const altitudeScore = Math.min(50, altitude / 40);
// Changed to: const altitudeScore = Math.min(50, altitude / 41);
// No test verified the exact contribution ratio
```

Added parameterized test:

```typescript
test.each([
  [0, 0],      // 0 altitude = 0 points
  [40, 1],     // 40 altitude = 1 point
  [400, 10],   // 400 altitude = 10 points
  [2000, 50]   // 2000 altitude = max 50 points
])("altitude %i contributes %i to score", (altitude, expectedContribution) => {
  // Test with neutral stability and speed to isolate altitude contribution
  const score = calculateScore(altitude, "stable", 5);
  const baseScore = 20; // Stable contribution
  expect(score).toBeCloseTo(expectedContribution + baseScore, 0);
});
```

After iteration: 41 tests, 87% mutation score.

**What makes these tests mutation-resistant**:

- Boundary value testing (0, 1, max, max+1)
- Parameterized tests catch arithmetic mutations
- Edge case coverage (NaN, Infinity, negative)
- Behavior verification (higher altitude = higher score) catches operator mutations

### Example 2: useFlight.ts + useFlight.test.ts

**470-line integration test, zero mocks**

File: `sandbox/raccoon-rocket-lab/apps/client/tests/unit/useFlight.test.ts`

No mocks. Tests use real React rendering, Jest fake timers, real physics. Mocking React state + timers + physics would test mocks, not hook behavior.

**Structure**: Every `describe` starts with "Requirement: [ID] - [description]". 8 requirements × 3-8 tests each.

**Timing abstraction** - `advanceUntil` helper:

```typescript
advanceUntil(() => result.current.status === "landed");
expect(result.current.status).toBe("landed");
```

Test passes whether landing takes 3.7s or 8.2s. Timer intervals and physics step size can change without breaking tests. Mutation score: 82%.

### Example 3: Infrastructure Test

**Meta-testing** - `config.test.ts` validates Stryker configuration. Tests verify config file exists, uses Vitest, targets correct files, excludes test files.

Why? Configuration drift breaks mutation testing. Tests document required structure. CI fails fast if config is wrong. Pattern extends to ESLint, TypeScript, build configs.

## When This Workflow Works

**Use for**: New features with clear requirements. Complex logic (scoring, parsers, state machines). Security-critical code (auth, crypto, validation). Team collaboration (specs communicate intent). Refactoring legacy code.

**Skip for**: Trivial changes (typos, constants). Obvious fixes. Exploratory spikes. Rapidly changing requirements. Prototype code.

**Adapt for**: Different tools (pytest + mutmut, JUnit + pitest, go test + go-mutesting). Different team preferences (mutation-first, property-based). Different domains (medical devices need higher rigor). Different project phases (early development skips mutation, mature products need 90%+ scores).

Principles transfer: context isolation, forcing functions, mutation verification.

## Next Steps

Examine `raccoon-rocket-lab` sandbox for working patterns. Try workflow on a small feature. Notice where it helps and where it creates friction. Combine with other approaches (mutation-first, property-based) as needed.
