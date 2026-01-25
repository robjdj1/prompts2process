# Testing Concepts for AI-Assisted Development

AI generates tests faster than humans review them. Research shows **0.4% of AI-generated tests provide genuine verification** ([Wireframe.today](https://www.wireframe.today/quality-assurance/ai-generated-unit-tests-failure-case-study)). The rest executes code without verifying correctness.

This creates the core problem: AI documents what code *does*. Humans specify what code *should do*. When AI reads implementation before writing tests, bugs become features in the test suite.

## The False Confidence Gap

Code with 84% coverage but 46% mutation score reveals the gap ([KeelCode analysis](https://keelcode.dev/blog/ai-tests-safety-illusion)). That 38-point difference is where bugs hide - tests that execute lines without catching faults.

Coverage: "This line ran."
Mutation: "This test caught a deliberate bug."

The gap shows tests that pass when you break the code.

## Testing Approaches with AI

Multiple valid approaches exist. Choose based on context and constraints.

**TDD + Mutation** (this workshop): Write failing tests from requirements, implement to pass, verify with mutation testing. Custom agents enforce context isolation. Best for new features with clear requirements.

**Mutation-First**: Implement code, generate mutants, write tests to kill survivors. Iterate until mutation score hits threshold. Best for characterizing existing code.

**Property-Based**: Define invariants, generate randomized inputs, shrink failures to minimal cases. Tools: Hypothesis (Python), fast-check (TypeScript). Best for algorithms and data structures.

**Approval/Snapshot**: Capture current behavior, verify against snapshots, review diffs on change. Best for refactoring and legacy code.

**REPL-Driven**: Explore behavior interactively, capture cases as tests. Best for exploratory work in unfamiliar domains.

These combine. Use TDD for features, property-based for algorithms within those features.

## Why TDD + Mutation for This Workshop

Forcing functions keep humans in control during rapid AI generation. Without checkpoints, features appear that weren't requested, edge cases get ignored, tests disappear when they fail.

Context isolation prevents contamination. The spec-writer reads requirements but never implementation. The isolated-test-writer reads specs but never code. General agents implement only after tests exist.

Mutation testing exposes quality gaps. One analysis: 84% coverage, 46% mutation score. 38 points where bugs hide. Run `make mutation` in sandbox to see real thresholds (70% breaks build, 80% is high quality).

Custom agents enforce disciplines. Spec-writer blocks implementation reads. Isolated-test-writer blocks contamination. Slop-test-reviewer catches anti-patterns. General agents drift; specialized agents enforce.

Fast tooling makes tight loops practical. Vitest: <100ms test runs. Stryker: incremental mutation testing. Biome: <50ms linting. Compare to 40-second test suites that developers skip.

Economics: 50 edits × 2s wait = 100s blocked per session. Fast tools remove friction. Slow tools kill TDD adoption.

Real examples in sandbox: `scoring.test.ts` has 41 tests with boundary coverage. `useFlight.test.ts` runs 470 lines with zero mocks. Mutation testing enforces 70% threshold. Infrastructure tests validate config.

## Test Type Decision Framework

| Type | Purpose | Speed | Example | AI Weakness |
|------|---------|-------|---------|-------------|
| Unit | Single function behavior | <10ms | `calculateScore(100, "stable", 5)` | Over-mocks, misses invariants |
| Integration | Component contracts | 100ms-1s | API + database + validation | Weak error cases |
| E2E | User workflows | 2-10s | Launch rocket, see score, reset | Brittle selectors |
| Property | Invariants across randomized inputs | 10-100ms | Score always 0-100 | Identifying meaningful properties |

**Test Pyramid**: 70-80% unit (fast feedback), 15-25% integration (contracts), 5-10% E2E (critical paths). AI generates thousands of E2E tests easily - resist. They're slow, brittle, hide failure sources.

**Decision triggers**:
- Verifying business logic? → Unit + property-based
- Verifying component interactions? → Integration with real dependencies
- Verifying user experience? → E2E with Playwright
- Verifying invariants? → Property-based with generators

## Common Anti-Patterns

Seven patterns reveal AI slop. The slop-test-reviewer agent detects these.

**Mock abuse**: Assertions verify mocked values.
```typescript
const mockUser = { id: 123 };
when(service.get()).thenReturn(mockUser);
expect(result.id).toBe(123); // Always passes
```

**Tautological**: Values compared to themselves.
```typescript
expect(user.name).toBe(user.name); // Useless
```

**Existence-only**: Checks fields exist without verifying values.
```typescript
expect(response).toHaveProperty("userId"); // Weak
expect(response.userId).toBe(expectedId);   // Strong
```

**Implementation mirroring**: Test recapitulates code logic.
```typescript
expect(calc(a, b)).toBe(a * 0.5 + bonus(b)); // Duplicates implementation
```

**Happy path only**: Missing error cases, boundary tests.

**Copy-paste variations**: 50 near-identical tests. Use `test.each()` for parameterization.

**Variable amnesia**: Undefined variables signal hallucination.

Detection: Mock count > assertion count. Only `toHaveProperty` checks. No `toThrow` tests. 10+ identical test structures.

Remediation details in [tdd-example-workflow.md](./tdd-example-workflow.md).

## Mutation Testing Baseline

Mutation testing introduces deliberate faults. If tests pass, they don't verify correctness.

**Mechanics**:
1. Change `<` to `<=` in source
2. Run test suite
3. Tests fail → mutant killed (good)
4. Tests pass → mutant survived (weak test)
5. Score = killed / total

**Workshop thresholds** (from sandbox):
- <70%: Build breaks
- 80%+: High quality

**Example**:
```typescript
// Original
if (day < 1) return false;

// Mutant
if (day <= 1) return false;

// Weak test (survives)
expect(isValid(0)).toBe(false); // Passes both

// Strong test (kills mutant)
expect(isValid(1)).toBe(true); // Fails mutant
```

Integration: After tests pass, run `make mutation`. Survivors reveal missing tests. Feed to AI for targeted generation. Iterate to threshold.

Cost: Mutation testing is expensive (10× slower). Run manually before PRs, not on every commit. Reserve CI mutation for critical paths (auth, payments).

## Integration with Workshop Concepts

Fast feedback tools ([validation concepts](../validation/index.md)): Vitest <100ms vs 40s test suites. Stryker incremental mutation. Biome <50ms linting.

Mechanical enforcement ([hooks](../hooks/index.md)): `PreToolUse` blocks implementation reads during test writing. `PostToolUse` auto-runs tests after edits. Event-driven enforcement beats "please don't" instructions.

Workflow compression ([skills](../skills/index.md)): test-driving-with-ai skill packages procedures, warning signs, recovery patterns, research citations. Skills compress complex workflows.

Specialized [subagents](../subagents.md): General agents drift. Spec-writer reads requirements, never implementation. Isolated-test-writer reads specs, never code. Slop-test-reviewer detects anti-patterns. Specialization creates enforcement.

Instruction limits ([rules concepts](../rules/index.md)): "Don't read implementation" works 95% probabilistically. Hooks + agents work 100% deterministically. Physical enforcement, not advisory guidance.

## Next Steps

Read [TDD + Mutation Example Workflow](./tdd-example-workflow.md) for phase-by-phase integration.

Examine `raccoon-rocket-lab` sandbox for working examples.

Adapt principles (isolation, forcing functions, mutation verification) to your tools and context.
