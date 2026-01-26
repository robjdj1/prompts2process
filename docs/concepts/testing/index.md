# Testing Concepts for AI-Assisted Development

AI can generate tests faster than humans can review them. In practice, many AI-generated tests execute code without checking correctness.

The practical risk is simple: AI tends to document what code *does*, while humans need tests that specify what code *should do*. If AI reads implementation before writing tests, existing bugs can become test expectations.



## Approaches when using AI

Several approaches work, depending on what you are trying to validate.

- TDD + mutation (this workshop): write failing tests from requirements, implement to pass, then verify with mutation testing. Works well for new features with clear requirements and strong isolation rules.
- Mutation-first: implement code, generate mutants, and add tests to kill survivors. Useful for characterizing existing code.
- Property-based: define invariants and generate randomized inputs. Best for algorithms and data structures.
- Approval/snapshot: capture current behavior and review diffs. Useful for refactoring and legacy code.
- REPL-driven: explore behavior interactively, then capture cases as tests. Useful when learning a new domain.

You can mix these; for example, TDD for a feature and property-based tests inside its core algorithm.

## Why this workshop uses TDD + mutation

The workshop emphasizes human control in fast AI-assisted cycles. Without checkpoints, AI can add unrequested behavior, miss edge cases, or remove tests that fail.

Context isolation is the main guardrail. The spec-writer reads requirements but not implementation. The isolated-test-writer reads specs but not code. Implementation happens after tests exist.

Mutation testing then exposes weak verification by revealing survivors that tests did not catch.

Specialized agents enforce the workflow. Spec-writer prevents implementation reads, isolated-test-writer blocks contamination, and slop-test-reviewer flags anti-patterns.

Fast feedback keeps the loop tolerable. The examples later in this section show the style in practice.

## Choosing test types

| Type        | Purpose                             | Speed  | Example                            | AI Weakness                       |
|-------------|-------------------------------------|--------|------------------------------------|-----------------------------------|
| Unit        | Single function behavior            | Fast   | `calculateScore(100, "stable", 5)` | Over-mocks, misses invariants     |
| Integration | Component contracts                 | Medium | API + database + validation        | Weak error cases                  |
| E2E         | User workflows                      | Slow   | Launch rocket, see score, reset    | Brittle selectors                 |
| Property    | Invariants across randomized inputs | Medium | Score always 0-100                 | Identifying meaningful properties |

Test pyramid guidance: most tests should be unit and integration, with a small number of E2E tests for critical paths. AI can generate E2E tests quickly; keep them limited because they are slow and brittle.

Decision triggers:
- Verifying business logic? → Unit + property-based
- Verifying component interactions? → Integration with real dependencies
- Verifying user experience? → E2E with browser automation
- Verifying invariants? → Property-based with generators

## Common failure modes

Patterns that often show up in AI-written tests; the slop-test-reviewer agent looks for them.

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

## Mutation testing basics

Mutation testing introduces deliberate faults. If tests still pass, verification is weak.

**Mechanics**:
1. Change `<` to `<=` in source
2. Run test suite
3. Tests fail → mutant killed (good)
4. Tests pass → mutant survived (weak test)
5. Score = killed / total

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

Integration: after tests pass, run mutation testing. Survivors point to missing tests.

## How this fits the workshop

The workflow relies on fast feedback tools ([validation concepts](../validation/index.md)) and hard enforcement via hooks ([hooks](../hooks/index.md)) to keep tests isolated from implementation.

Workflow skills ([skills](../skills/index.md)) and specialized [subagents](../subagents.md) keep responsibilities separated and reduce drift. The [rules concepts](../rules/index.md) section explains why hard enforcement beats best-effort instructions.

## Next Steps

Read [TDD + Mutation Example Workflow](./tdd-example-workflow.md) for phase-by-phase integration.

Examine `raccoon-rocket-lab` sandbox for working examples.

Adapt principles (isolation, forcing functions, mutation verification) to your tools and context.
