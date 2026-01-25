# Stryker Mutation Testing Configuration Tests

## Purpose
Environment validation tests for Stryker mutation testing configuration. These tests verify that the configuration file exists and has the required structure specified in RLAB-DEVTOOLS REQ-1.

## Test Scope
These are **infrastructure tests**, NOT mutation testing execution tests. They validate:
- Configuration file existence and readability
- Required field presence and structure
- Plugin configuration
- Reporter configuration
- File exclusion patterns

## Requirements Coverage

### REQ-1.1: Configuration file exists
- Verifies stryker.config.mjs exists at correct path
- Verifies file is readable

### REQ-1.2: Test runner configuration
- Verifies testRunner is set to "vitest"

### REQ-1.3: Vitest runner plugin
- Verifies @stryker-mutator/vitest-runner is included in plugins

### REQ-1.4: TypeScript checker plugin
- Verifies @stryker-mutator/typescript-checker is included

### REQ-1.5: Package manager configuration
- Verifies packageManager is set to "bun"

### REQ-1.6: Mutation scope
- Verifies mutate field exists
- Verifies mutate is defined as an array

### REQ-1.7: HTML reporter
- Verifies html reporter is included in reporters array

### REQ-1.8: Report output directory
- Verifies htmlReporter configuration exists
- Verifies reportDir is defined as a string path

### REQ-1.9: Test file exclusion
- Verifies test files are excluded from mutation
- Checks for !**/*.test.* or !**/*.spec.* patterns

### REQ-1.10: Temporary directory exclusion
- Verifies .stryker-tmp directory is excluded from mutation

### Additional validations
- Verifies config exports a valid module
- Verifies all required top-level fields are present

## Test Status (Initial RED Phase)
As of initial creation, 8 tests are failing because the config is missing:
- TypeScript checker plugin
- Bun package manager configuration
- HTML reporter configuration
- htmlReporter reportDir configuration
- Test file exclusion patterns
- .stryker-tmp exclusion pattern
- reporters field

7 tests are passing:
- File existence
- File readability
- Vitest test runner
- Vitest runner plugin
- Mutation scope field existence
- Mutate array structure
- Module export structure

## Test Approach
Tests use file system operations to:
1. Read the configuration file content
2. Parse for required patterns using regex
3. Assert on structure and field presence

No actual Stryker execution occurs - these are fast validation tests only.

## Running Tests
```bash
cd sandbox/raccoon-rocket-lab/apps/client
bun test tests/infrastructure/mutation/config.test.ts
```

## Context Isolation
These tests were written from requirements alone, without reading implementation code. They verify what the configuration SHOULD contain according to RLAB-DEVTOOLS REQ-1 specification.
