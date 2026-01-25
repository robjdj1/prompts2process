---
feature: Mutation Testing and Dead Code Analysis Tooling
identifier: RLAB-DEVTOOLS
status: in_progress
---

# Mutation Testing and Dead Code Analysis Tooling Specification

## Summary

Add mutation testing and dead code analysis capabilities to the Raccoon Rocket Lab sandbox application to validate test quality and maintain codebase health. This feature integrates Stryker mutation testing and Knip dead code analysis into the existing Turborepo monorepo workflow, providing automated quality gates and actionable feedback for developers.

## Design Decisions

| Question | Decision |
|----------|----------|
| Mutation testing tool | Stryker Mutator with Vitest runner and TypeScript checker |
| Dead code analysis tool | Knip |
| Scope of mutation testing | Client application only (server uses Bun test, not currently supported by Stryker) |
| Scope of dead code analysis | Entire monorepo (all workspaces) |
| Integration approach | Turborepo tasks + Makefile targets for easy invocation |
| Configuration location | Tool configs at workspace root, per-package overrides where needed |
| Mutation threshold enforcement | Configurable thresholds in stryker.config.mjs with CI-friendly break values |
| Report output | HTML reports in `reports/` directory (already ignored by Biome) |
| CI integration | Tasks available via Turborepo, Makefile provides simple interface |
| Stryker package manager | Bun (update from current npm setting in stryker.config.mjs) |

## Requirements

All requirements follow EARS (Easy Approach to Requirements Syntax) notation.

### RLAB-DEVTOOLS-REQ-1: Mutation Testing Configuration

RLAB-DEVTOOLS-REQ-1.1: The client application shall use Stryker Mutator to perform mutation testing on unit tests.

RLAB-DEVTOOLS-REQ-1.2: The mutation testing configuration shall specify which source files to mutate.

RLAB-DEVTOOLS-REQ-1.3: The mutation testing configuration shall define mutation score thresholds for high, low, and break values.

RLAB-DEVTOOLS-REQ-1.4: The mutation testing configuration shall use Vitest as the test runner.

RLAB-DEVTOOLS-REQ-1.5: The mutation testing configuration shall use the TypeScript checker plugin to avoid type errors in mutants.

RLAB-DEVTOOLS-REQ-1.6: The mutation testing configuration shall use Bun as the package manager.

RLAB-DEVTOOLS-REQ-1.7: The mutation testing configuration shall exclude test files, e2e tests, and the `.stryker-tmp` directory from mutation.

**Acceptance Criteria:**

- **Given** the client application has a stryker.config.mjs file
  **When** mutation testing is invoked
  **Then** Stryker uses Vitest runner, TypeScript checker, and Bun package manager

- **Given** mutation testing runs against the codebase
  **When** mutants are generated
  **Then** only specified source files are mutated, excluding test files and temporary directories

- **Given** mutation testing completes
  **When** the mutation score is below the break threshold
  **Then** the process exits with a non-zero status code

---

### RLAB-DEVTOOLS-REQ-2: Mutation Testing Scope

RLAB-DEVTOOLS-REQ-2.1: The mutation testing shall target TypeScript source files in the client application.

RLAB-DEVTOOLS-REQ-2.2: The mutation testing configuration shall allow developers to specify which files or directories to mutate via the `mutate` configuration array.

RLAB-DEVTOOLS-REQ-2.3: The mutation testing shall exclude the server application until Stryker supports Bun test runner.

**Acceptance Criteria:**

- **Given** the mutation testing configuration includes `src/lib/*.ts`
  **When** mutation testing runs
  **Then** all TypeScript files in `src/lib/` are mutated

- **Given** the mutation testing configuration includes `src/hooks/useFlight.ts`
  **When** mutation testing runs
  **Then** the useFlight hook is mutated

- **Given** the server application uses Bun test
  **When** evaluating mutation testing scope
  **Then** the server is excluded from mutation testing until Stryker supports Bun test runner

---

### RLAB-DEVTOOLS-REQ-3: Mutation Testing Reports

RLAB-DEVTOOLS-REQ-3.1: When mutation testing completes, the system shall generate an HTML report.

RLAB-DEVTOOLS-REQ-3.2: The mutation testing reports shall be output to the `reports/mutation/` directory.

RLAB-DEVTOOLS-REQ-3.3: The mutation testing reports shall not be committed to version control.

RLAB-DEVTOOLS-REQ-3.4: When mutation testing runs, the system shall log mutation scores and threshold status to stdout.

**Acceptance Criteria:**

- **Given** mutation testing completes successfully
  **When** the user checks the reports directory
  **Then** an HTML report exists at `apps/client/reports/mutation/index.html`

- **Given** mutation testing completes
  **When** the user views stdout
  **Then** mutation scores and threshold comparisons are displayed

- **Given** the reports directory contains mutation reports
  **When** the user runs `git status`
  **Then** the reports directory is not shown as an untracked file

---

### RLAB-DEVTOOLS-REQ-4: Dead Code Analysis Configuration

RLAB-DEVTOOLS-REQ-4.1: The monorepo shall use Knip to detect unused exports, dependencies, and files.

RLAB-DEVTOOLS-REQ-4.2: The dead code analysis configuration shall respect the monorepo workspace structure.

RLAB-DEVTOOLS-REQ-4.3: The dead code analysis configuration shall scan all workspaces (client, server, and shared packages).

RLAB-DEVTOOLS-REQ-4.4: The dead code analysis configuration shall understand Turborepo, Vite, Vitest, Playwright, and Bun project types.

RLAB-DEVTOOLS-REQ-4.5: The dead code analysis shall exclude known entry points such as `main.tsx`, `index.ts`, and configuration files.

RLAB-DEVTOOLS-REQ-4.6: The dead code analysis configuration shall reside at the monorepo root as `knip.json`.

**Acceptance Criteria:**

- **Given** a knip.json configuration exists at the root
  **When** Knip runs
  **Then** it analyzes all three workspaces: client, server, and shared

- **Given** the client workspace uses Vite, Vitest, and Playwright
  **When** Knip analyzes the client workspace
  **Then** it detects these project types and applies appropriate rules

- **Given** the server workspace uses Bun
  **When** Knip analyzes the server workspace
  **Then** it detects Bun project type and applies appropriate rules

- **Given** `main.tsx` is a Vite entry point
  **When** Knip runs
  **Then** `main.tsx` is not flagged as unused

---

### RLAB-DEVTOOLS-REQ-5: Dead Code Analysis Reports

RLAB-DEVTOOLS-REQ-5.1: When dead code analysis completes, the system shall output results to stdout.

RLAB-DEVTOOLS-REQ-5.2: The dead code analysis shall report unused files, unused exports, unused dependencies, and unlisted dependencies.

RLAB-DEVTOOLS-REQ-5.3: When no issues are found, the dead code analysis shall report success with zero exit code.

RLAB-DEVTOOLS-REQ-5.4: When issues are found, the dead code analysis shall report issues grouped by category and workspace.

**Acceptance Criteria:**

- **Given** the codebase has an unused export in shared package
  **When** Knip runs
  **Then** the unused export is reported under the shared workspace section

- **Given** the codebase has no dead code issues
  **When** Knip runs
  **Then** it reports success and exits with code 0

- **Given** the codebase has unused dependencies
  **When** Knip runs
  **Then** it lists the unused dependencies by workspace

---

### RLAB-DEVTOOLS-REQ-6: Turborepo Task Integration

RLAB-DEVTOOLS-REQ-6.1: The monorepo shall define a `test:mutation` task in the Turborepo pipeline.

RLAB-DEVTOOLS-REQ-6.2: The monorepo shall define a `deadcode` task in the Turborepo pipeline.

RLAB-DEVTOOLS-REQ-6.3: The `test:mutation` task shall depend on the `build` task to ensure shared packages are built first.

RLAB-DEVTOOLS-REQ-6.4: The `deadcode` task shall not depend on build, as it analyzes source files directly.

RLAB-DEVTOOLS-REQ-6.5: The Turborepo pipeline shall cache mutation testing results based on source file changes.

RLAB-DEVTOOLS-REQ-6.6: The Turborepo pipeline shall not cache dead code analysis results, as configuration changes may affect output.

**Acceptance Criteria:**

- **Given** the user runs `bun run test:mutation`
  **When** Turborepo executes the task
  **Then** it first builds shared dependencies, then runs mutation testing on client

- **Given** the user runs `bun run deadcode`
  **When** Turborepo executes the task
  **Then** it runs Knip without requiring prior build

- **Given** mutation testing runs twice with no source changes
  **When** Turborepo checks cache
  **Then** the second run uses cached results

- **Given** dead code analysis runs twice
  **When** Turborepo executes the task
  **Then** it does not use cached results

---

### RLAB-DEVTOOLS-REQ-7: Makefile Integration

RLAB-DEVTOOLS-REQ-7.1: The monorepo Makefile shall provide a `mutation` target that runs mutation testing.

RLAB-DEVTOOLS-REQ-7.2: The monorepo Makefile shall provide a `deadcode` target that runs dead code analysis.

RLAB-DEVTOOLS-REQ-7.3: The Makefile targets shall delegate to Turborepo for task execution.

RLAB-DEVTOOLS-REQ-7.4: The Makefile targets shall be invocable from the monorepo root.

**Acceptance Criteria:**

- **Given** the user is in the monorepo root
  **When** they run `make mutation`
  **Then** mutation testing executes via Turborepo

- **Given** the user is in the monorepo root
  **When** they run `make deadcode`
  **Then** dead code analysis executes via Turborepo

- **Given** the user runs `make mutation` from the repository root
  **When** the Makefile processes the target
  **Then** it changes to the monorepo directory and invokes Turborepo

---

### RLAB-DEVTOOLS-REQ-8: Developer Workflow

RLAB-DEVTOOLS-REQ-8.1: When developers add new source files, they shall be able to include them in mutation testing by updating the `mutate` array.

RLAB-DEVTOOLS-REQ-8.2: When developers want to adjust mutation thresholds, they shall be able to modify `thresholds` in stryker.config.mjs.

RLAB-DEVTOOLS-REQ-8.3: When developers want to exclude files from dead code analysis, they shall be able to add ignore patterns to knip.json.

RLAB-DEVTOOLS-REQ-8.4: The mutation testing and dead code analysis tools shall integrate seamlessly with existing development workflows.

**Acceptance Criteria:**

- **Given** a developer adds a new utility file at `src/utils/math.ts`
  **When** they update `mutate: ["src/lib/*.ts", "src/utils/math.ts"]`
  **Then** mutation testing includes the new file

- **Given** a developer wants stricter mutation thresholds
  **When** they set `thresholds: { high: 90, low: 80, break: 80 }`
  **Then** mutation testing enforces the new thresholds

- **Given** a file is intentionally unused for future use
  **When** the developer adds it to Knip ignore patterns
  **Then** Knip does not report it as dead code

- **Given** the developer runs the full test suite
  **When** they invoke `bun run test` followed by `make mutation`
  **Then** both unit tests and mutation tests execute without conflicts

---

### RLAB-DEVTOOLS-REQ-9: Monorepo Awareness

RLAB-DEVTOOLS-REQ-9.1: Where the client application has mutation testing configured, the server application shall not run mutation testing until Stryker supports Bun test.

RLAB-DEVTOOLS-REQ-9.2: Where the shared package exports types and schemas, dead code analysis shall not flag exports used only by other workspaces as unused.

RLAB-DEVTOOLS-REQ-9.3: The dead code analysis shall understand workspace protocol dependencies (e.g., `workspace:*`).

**Acceptance Criteria:**

- **Given** the shared package exports a Zod schema used by both client and server
  **When** Knip runs
  **Then** the export is not flagged as unused

- **Given** the server uses `bun test`
  **When** evaluating mutation testing applicability
  **Then** the server is excluded from mutation testing scope

- **Given** the client depends on `@raccoon-rocket-lab/shared` via `workspace:*`
  **When** Knip analyzes dependencies
  **Then** it resolves the workspace dependency correctly

---

### RLAB-DEVTOOLS-REQ-10: Continuous Integration Readiness

RLAB-DEVTOOLS-REQ-10.1: When mutation score falls below the break threshold, mutation testing shall exit with non-zero status.

RLAB-DEVTOOLS-REQ-10.2: When dead code is detected, the dead code analysis shall exit with non-zero status.

RLAB-DEVTOOLS-REQ-10.3: The mutation testing and dead code analysis tasks shall be invocable from CI/CD pipelines.

RLAB-DEVTOOLS-REQ-10.4: The mutation testing shall support non-interactive execution without prompts.

**Acceptance Criteria:**

- **Given** mutation score is 65 percent and break threshold is 70 percent
  **When** mutation testing completes
  **Then** the process exits with non-zero status

- **Given** Knip detects 3 unused exports
  **When** dead code analysis completes
  **Then** the process exits with non-zero status

- **Given** a CI pipeline runs `bun run test:mutation`
  **When** Stryker executes
  **Then** it runs non-interactively and produces CI-friendly output

- **Given** a CI pipeline runs `bun run deadcode`
  **When** Knip executes
  **Then** it runs without user interaction and produces machine-readable output

---

## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| No unit tests exist for a mutated file | Stryker reports all mutants as survived, mutation score is 0 percent |
| Mutation testing run while dev server is running | No conflict, mutation testing runs in isolation |
| Knip config missing or malformed | Knip exits with error, provides helpful error message |
| Developer adds dependency but doesn't import it | Knip flags dependency as unused |
| Developer exports function for future use | Knip flags export as unused unless ignored |
| Multiple workspaces export same symbol name | Knip analyzes each workspace independently, no conflict |
| Stryker mutates type definitions | TypeScript checker plugin prevents type-invalid mutants from running |
| Turborepo cache invalidation needed | Deleting `.turbo/` cache forces fresh execution |
| Running mutation testing without prior build | Turborepo dependency ensures build runs first |
| Running dead code analysis on empty workspace | Knip reports no issues, exits with code 0 |
| Shared package has internal exports not used externally | Knip flags as unused unless internal usage is detected |
| HTML report directory doesn't exist | Stryker creates directory automatically |
| Concurrent mutation testing runs | Stryker isolates runs via `.stryker-tmp` directory per run |

---

## Implementation Notes

*Note: These are suggestions for implementers, not requirements. Implementation teams may choose alternative approaches.*

### Stryker Configuration Recommendations

- Start with conservative mutate patterns (e.g., `src/lib/*.ts`) and expand incrementally
- Set initial thresholds based on current test quality (e.g., `{ high: 80, low: 70, break: 70 }`)
- Use `typescript-checker` plugin to avoid wasting time on type-invalid mutants
- Consider excluding complex integration code initially to focus on pure logic
- HTML reports are excellent for identifying weak test coverage

### Knip Configuration Recommendations

- Use workspace-aware configuration with per-workspace overrides
- Start with lenient ignore patterns, tighten over time
- Consider separate configs for production vs. dev dependencies
- Knip's default heuristics are good, but may need workspace-specific tuning
- Consider running Knip as a pre-commit hook to catch issues early

### Turborepo Task Configuration

```json
{
  "test:mutation": {
    "dependsOn": ["^build"],
    "outputs": ["reports/mutation/**"],
    "cache": true
  },
  "deadcode": {
    "cache": false
  }
}
```

### Makefile Integration Pattern

```makefile
mutation:
	@$(MAKE) -C $(WEBAPP_DIR) turbo-mutation

deadcode:
	@$(MAKE) -C $(WEBAPP_DIR) turbo-deadcode

.PHONY: mutation deadcode
```

### Accessibility and Usability

- Provide clear, actionable error messages when thresholds are violated
- HTML reports should be accessible via browser with clear navigation
- Consider adding a `make help` target that documents available quality checks
- Integrate with editor tooling where possible (e.g., VSCode tasks)

### Future Enhancements

- Add Stryker support for server once Bun test runner is available
- Integrate mutation testing into pre-push hooks for critical files
- Add Knip to CI/CD pipeline with automated issue tracking
- Generate mutation testing badges for README
- Explore incremental mutation testing for faster feedback
