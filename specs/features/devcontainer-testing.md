---
feature: Devcontainer Testing Infrastructure
identifier: REPO-DEVCON
status: complete
questions: []
---

# Devcontainer Testing Infrastructure Specification

## Summary

This specification defines the behavioral requirements for testing devcontainer profiles to ensure they correctly provision runtime dependencies (Bun) and integrate with webapp lifecycle management. The test infrastructure validates that workshop attendees can clone the repository, spin up any devcontainer profile, and run the sandbox webapp successfully.

For core webapp lifecycle functionality (make web, make web-background, make web-down), see `requirements/webapp-lifecycle.md`.

## Actors

- **Developer**: Invokes make targets to control the webapp and run tests
- **Workshop Attendee**: Clones repository and launches devcontainer for the first time
- **Makefile System**: Orchestrates process lifecycle and test execution
- **Devcontainer Profile**: Defines container configuration and runtime dependencies
- **Test Infrastructure**: Validates devcontainer provisioning and webapp lifecycle

## Configuration Reference

| Element | Location | Purpose |
|---------|----------|---------|
| Process Group ID | `.webapp.pgid` | Track process group for termination |
| Webapp Logs | `.webapp.log` | Capture stdout/stderr in background mode |
| Test Logs | `.local/devcontainer-test-logs/` | Store test execution logs with timestamps |
| Bun Runtime | `/usr/local/bin/bun` | JavaScript runtime for webapp execution |

## Requirements

All requirements follow EARS (Easy Approach to Requirements Syntax) notation.

### REPO-DEVCON-REQ-1: Runtime Provisioning

REPO-DEVCON-REQ-1.1: When a devcontainer profile is built, the system shall install the Bun runtime.

REPO-DEVCON-REQ-1.2: When a devcontainer is built, the Bun runtime shall be available in the PATH.

REPO-DEVCON-REQ-1.3: When a devcontainer is built, the system shall install Bun binaries to `/usr/local/bin`.

**Acceptance Criteria:**

- **Given** a devcontainer profile is built
  **When** the container starts
  **Then** `bun --version` executes successfully and returns a version number

- **Given** the claude-code profile is built
  **When** the container starts
  **Then** Bun is installed at `/usr/local/bin/bun`

- **Given** the opencode profile is built
  **When** the container starts
  **Then** Bun is installed at `/usr/local/bin/bun`

---

### REPO-DEVCON-REQ-2: Webapp Lifecycle Integration

REPO-DEVCON-REQ-2.1: The devcontainer test infrastructure shall validate webapp lifecycle functionality defined in `requirements/webapp-lifecycle.md`.

REPO-DEVCON-REQ-2.2: When a devcontainer profile is tested, the system shall verify that all webapp lifecycle make targets function correctly within that profile.

**Acceptance Criteria:**

- **Given** a devcontainer profile test is executing
  **When** the webapp lifecycle validation step runs
  **Then** all requirements from `requirements/webapp-lifecycle.md` are verified

- **Given** a devcontainer profile test completes successfully
  **When** the results are reviewed
  **Then** the profile supports `make web`, `make web-background`, and `make web-down` as specified in the webapp lifecycle requirements

---

### REPO-DEVCON-REQ-3: Prerequisite Validation

REPO-DEVCON-REQ-3.1: When a test target is invoked, the system shall verify that the `devcontainer` CLI is installed.

REPO-DEVCON-REQ-3.2: When a test target is invoked, the system shall verify that Docker is installed.

REPO-DEVCON-REQ-3.3: If prerequisites are missing, the system shall display an error message indicating which tool is missing.

**Acceptance Criteria:**

- **Given** the devcontainer CLI is not installed
  **When** `make devcontainer-test` is invoked
  **Then** the system displays "Error: devcontainer CLI not found" and exits with non-zero status

- **Given** Docker is not installed
  **When** `make devcontainer-test` is invoked
  **Then** the system displays "Error: docker not found" and exits with non-zero status

- **Given** all prerequisites are installed
  **When** `make devcontainer-test` is invoked
  **Then** the test proceeds without prerequisite errors

---

### REPO-DEVCON-REQ-4: Five-Step Test Validation

REPO-DEVCON-REQ-4.1: When a profile test executes, the system shall verify devcontainer build completes successfully.

REPO-DEVCON-REQ-4.2: When a profile test executes, the system shall verify tool availability (node, uv, python3, git, jq, ripgrep, bun).

REPO-DEVCON-REQ-4.3: When a profile test executes, the system shall verify project dependencies install successfully.

REPO-DEVCON-REQ-4.4: When a profile test executes, the system shall verify profile-specific features (firewall for secure profiles, network access for standard profiles).

REPO-DEVCON-REQ-4.5: When a profile test executes, the system shall verify webapp lifecycle functionality.

**Acceptance Criteria:**

- **Given** a profile test is executed
  **When** step 1 completes
  **Then** the devcontainer is built without errors

- **Given** a profile test is executed
  **When** step 2 completes
  **Then** all required tools (node, uv, python3, git, jq, ripgrep, bun) are available

- **Given** a profile test is executed
  **When** step 3 completes
  **Then** `uv sync --frozen` succeeds and `mkdocs build --strict` succeeds

- **Given** a secure profile test is executed
  **When** step 4 completes
  **Then** allowed domains are reachable and blocked domains are blocked

- **Given** a standard profile test is executed
  **When** step 4 completes
  **Then** external network access is available

---

### REPO-DEVCON-REQ-5: Webapp Lifecycle Behavioral Validation

REPO-DEVCON-REQ-5.1: When the webapp lifecycle test executes, the system shall verify `bun install --frozen-lockfile` succeeds.

REPO-DEVCON-REQ-5.2: When the webapp lifecycle test executes, the system shall verify `make web-background` starts the webapp successfully.

REPO-DEVCON-REQ-5.3: When the webapp lifecycle test executes, the system shall verify the webapp process remains running after `make web-background` returns.

REPO-DEVCON-REQ-5.4: When the webapp lifecycle test executes, the system shall verify `make web-down` terminates all webapp processes.

REPO-DEVCON-REQ-5.5: When the webapp lifecycle test executes, the system shall verify `make web-down` is idempotent.

**Acceptance Criteria:**

- **Given** the webapp lifecycle test is running
  **When** `bun install --frozen-lockfile` is executed
  **Then** the command succeeds without errors

- **Given** `make web-background` is executed in the test
  **When** the test checks for running processes
  **Then** webapp-related processes are running

- **Given** `make web-background` has started the webapp
  **When** the test verifies the webapp state
  **Then** the webapp process group is active and the command has returned to the shell

- **Given** `make web-down` is executed in the test
  **When** the test checks for running processes
  **Then** zero webapp-related processes remain

- **Given** `make web-down` was already executed
  **When** `make web-down` is executed again
  **Then** the command succeeds without errors

---

### REPO-DEVCON-REQ-6: Test Log Management

REPO-DEVCON-REQ-6.1: When a profile test executes, the system shall save logs to `.local/devcontainer-test-logs/<profile>-<timestamp>.log`.

REPO-DEVCON-REQ-6.2: When a test completes, the system shall display the log file location.

REPO-DEVCON-REQ-6.3: When warnings are detected during testing, the system shall capture and report them without failing the test.

**Acceptance Criteria:**

- **Given** a profile test is executed
  **When** the test completes
  **Then** a log file exists at `.local/devcontainer-test-logs/<profile>-<timestamp>.log`

- **Given** a test completes
  **When** the cleanup phase runs
  **Then** the output displays "Test Log: <path-to-log-file>"

- **Given** Docker build warnings occur during testing
  **When** the test completes
  **Then** warnings are reported in the output but the test does not fail

- **Given** MkDocs navigation warnings occur during testing
  **When** the test completes
  **Then** warnings are reported in the output but the test does not fail

---

### REPO-DEVCON-REQ-7: Warning Detection

REPO-DEVCON-REQ-7.1: When a test executes, the system shall detect Docker build warnings.

REPO-DEVCON-REQ-7.2: When a test executes, the system shall detect UV dependency warnings.

REPO-DEVCON-REQ-7.3: When a test executes, the system shall detect MkDocs navigation warnings.

REPO-DEVCON-REQ-7.4: When warnings are detected, the system shall display them in a dedicated warnings section at test completion.

**Acceptance Criteria:**

- **Given** a Docker build produces a warning
  **When** the test completes
  **Then** the warning is captured in the log and displayed in the warnings section

- **Given** MkDocs detects a navigation issue
  **When** the test completes
  **Then** the warning is captured and displayed with text "not included in the 'nav'"

- **Given** no warnings are detected
  **When** the test completes
  **Then** the output displays "No warnings detected. Log saved for reference."

---

### REPO-DEVCON-REQ-8: Parallel Test Execution

REPO-DEVCON-REQ-8.1: When `PARALLEL=1` is set, the system shall execute all profile tests simultaneously.

REPO-DEVCON-REQ-8.2: When parallel tests execute, the system shall collect results from all background jobs.

REPO-DEVCON-REQ-8.3: When parallel tests complete, the system shall report pass/fail status for each profile.

**Acceptance Criteria:**

- **Given** `PARALLEL=1` is set
  **When** `make devcontainer-test-all-parallel` is invoked
  **Then** all profiles start testing simultaneously

- **Given** parallel tests are running
  **When** all tests complete
  **Then** the system displays pass/fail status for each profile

- **Given** one profile fails in parallel mode
  **When** all tests complete
  **Then** the test summary shows which profile(s) failed and the overall exit code is non-zero

---

### REPO-DEVCON-REQ-9: Container Cleanup

REPO-DEVCON-REQ-9.1: When a profile test completes, the system shall remove all containers created during the test.

REPO-DEVCON-REQ-9.2: The system shall identify test containers using the label `devcontainer-test-profile=<profile-name>`.

**Acceptance Criteria:**

- **Given** a profile test completes
  **When** cleanup runs
  **Then** all containers with label `devcontainer-test-profile=<profile-name>` are removed

- **Given** a test is interrupted with Ctrl+C
  **When** the trap handler executes
  **Then** test containers are removed before the script exits

---

## Interface Contract

The system shall provide the following make targets for devcontainer testing:

| Make Target | Parameters | Behavior |
|-------------|------------|----------|
| `make devcontainer-test` | `PROFILE=<profile-name>` | Test a single devcontainer profile |
| `make devcontainer-test-all` | None | Test all profiles sequentially |
| `make devcontainer-test-all-parallel` | None | Test all profiles in parallel |

---

## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| `make web-down` with nothing running | Completes successfully, no error output |
| `make web` when ports occupied by unrelated process | Fails with error from turborepo, does not kill unrelated process |
| `make web-background` called twice rapidly | First instance stopped, second instance starts cleanly |
| Stale PGID file exists but process not running | `make web-status` reports "not running (stale PGID file)" and removes file |
| Log file grows beyond 1GB | Handled by filesystem; not truncated automatically |
| Test interrupted with Ctrl+C | Cleanup handler removes containers and displays log location |
| Parallel tests with one profile failing | Other profiles continue; final summary shows failure count |
| Missing profile directory specified | Error message "Profile directory not found" |
| `bun install` fails during test | Test fails at step 5 with clear error message |
| Process group ignores SIGTERM | Process remains running until test timeout (implementation detail) |
| Multiple developers on same machine | Each instance tracked independently by working directory |

---

## Test Verification Matrix

| Requirement | Verification Method |
|-------------|---------------------|
| REPO-DEVCON-REQ-1: Runtime Provisioning | Step 2 of test-profile.sh verifies `bun --version` |
| REPO-DEVCON-REQ-2: Webapp Lifecycle Integration | See `requirements/webapp-lifecycle.md`; Step 5 validates integration |
| REPO-DEVCON-REQ-3: Prerequisite Validation | common.sh `check_prerequisites` verifies tools |
| REPO-DEVCON-REQ-4: Five-Step Test Validation | test-profile.sh executes all 5 steps |
| REPO-DEVCON-REQ-5: Webapp Lifecycle Test Steps | Step 5 of test-profile.sh verifies all sub-steps |
| REPO-DEVCON-REQ-6: Test Log Management | Trap handler in test-profile.sh verifies log creation |
| REPO-DEVCON-REQ-7: Warning Detection | Grep operations in test-profile.sh detect warnings |
| REPO-DEVCON-REQ-8: Parallel Test Execution | run-all-tests.sh with PARALLEL=1 verifies parallel execution |
| REPO-DEVCON-REQ-9: Container Cleanup | Trap handler verifies container removal via docker labels |
| Interface Contract | Execution of make targets verifies interface |

---

## Notes

- **Process Group Strategy**: Using PGID for process management is implementation-agnostic and automatically captures all child processes spawned by turborepo
- **Signal Handling**: SIGTERM is sent to the process group; SIGKILL is not implemented but could be added with a grace period
- **Portability**: Solution works on Linux and macOS (POSIX-compliant process group semantics)
- **Log Rotation**: Out of scope; long-running instances may accumulate large logs
- **Workshop Context**: This system supports the "Prompts to Process" workshop where attendees need a working webapp environment immediately after devcontainer launch
- **Dependency**: This feature depends on the core webapp lifecycle functionality defined in `requirements/webapp-lifecycle.md`
