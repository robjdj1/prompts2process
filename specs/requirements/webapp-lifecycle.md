---
feature: Webapp Lifecycle Management
identifier: REPO-WEBAPP
status: complete
questions: []
---

# Webapp Lifecycle Management Specification

## Summary

This specification defines the core behavioral requirements for managing webapp processes in a monorepo environment where a parent process (turborepo) spawns multiple child processes. The solution provides reliable start, stop, and monitoring capabilities through Makefile targets without hardcoding implementation-specific details like port numbers.

## Actors

- **Developer**: Invokes make targets to control the webapp
- **Makefile System**: Orchestrates process lifecycle
- **Process Manager**: Underlying mechanism that tracks and controls processes
- **Turborepo**: Parent process that spawns child dev servers

## Configuration Reference

| State Element | Storage | Purpose |
|---------------|---------|---------|
| Process Group ID | `.webapp.pgid` | Identify process group to terminate |
| Webapp Logs | `.webapp.log` | Capture stdout/stderr in background mode |
| Running Status | Derived from PGID validity | Check if webapp is running |

## Requirements

All requirements follow EARS (Easy Approach to Requirements Syntax) notation.

### REPO-WEBAPP-REQ-1: Clean Start Guarantee

REPO-WEBAPP-REQ-1.1: When a webapp start command is invoked, the system shall stop any existing webapp instance before starting the new instance.

REPO-WEBAPP-REQ-1.2: When a new webapp instance starts, the system shall verify that no port conflicts exist.

**Acceptance Criteria:**

- **Given** a webapp instance is already running
  **When** `make web` is invoked
  **Then** the existing instance is stopped before the new instance starts
  **And** the new instance starts successfully without port conflict errors

- **Given** a webapp instance is already running in background mode
  **When** `make web-background` is invoked
  **Then** the existing instance is stopped before the new instance starts
  **And** the new instance starts successfully in background mode

- **Given** no webapp instance is running
  **When** `make web` is invoked
  **Then** the webapp starts without errors
  **And** no "address already in use" errors occur

**Rationale**: Developers frequently restart the webapp during development. Leftover processes cause confusing errors and resource leaks.

---

### REPO-WEBAPP-REQ-2: Complete Process Termination

REPO-WEBAPP-REQ-2.1: When the system stops the webapp, the system shall terminate the parent process and all descendant processes.

REPO-WEBAPP-REQ-2.2: When the system stops the webapp, the system shall complete termination within 5 seconds.

REPO-WEBAPP-REQ-2.3: If processes ignore SIGTERM, the system shall send SIGKILL after the grace period to force termination.

REPO-WEBAPP-REQ-2.4: When termination completes, the system shall ensure zero webapp-related processes remain running.

**Acceptance Criteria:**

- **Given** a webapp is running with turborepo spawning 3 child processes
  **When** `make web-down` is invoked
  **Then** the parent process is terminated
  **And** all 3 child processes are terminated
  **And** the process count for webapp-related processes is zero

- **Given** a webapp is running
  **When** `make web-down` is invoked
  **Then** within 5 seconds all processes are terminated

- **Given** a webapp has processes that ignore SIGTERM
  **When** `make web-down` is invoked
  **And** processes do not terminate within the grace period
  **Then** SIGKILL is sent to force termination
  **And** all processes are terminated

**Rationale**: Turborepo spawns multiple child processes. Killing only the parent leaves zombie children consuming ports and resources.

---

### REPO-WEBAPP-REQ-3: Foreground Mode with Interactive Control

REPO-WEBAPP-REQ-3.1: When `make web` is invoked in an interactive terminal, the system shall block (not return to prompt) and display webapp logs in real-time.

REPO-WEBAPP-REQ-3.2: When the webapp is running in foreground mode and the user presses Ctrl+C, the system shall terminate all webapp processes and return control to the shell.

REPO-WEBAPP-REQ-3.3: When an error occurs in any child process in foreground mode, the system shall display the error in the terminal output.

**Acceptance Criteria:**

- **Given** the terminal is interactive
  **When** `make web` is invoked
  **Then** the command blocks (does not return to prompt)
  **And** stdout displays webapp logs in real-time

- **Given** the webapp is running in foreground mode
  **When** the user presses Ctrl+C
  **Then** all webapp processes (parent and children) are terminated
  **And** the make command exits with status 0 or 130 (SIGINT)
  **And** control returns to the shell prompt

- **Given** the webapp is running in foreground mode
  **When** an error occurs in any child process
  **Then** the error is visible in the terminal output

**Rationale**: During active development, developers need immediate log visibility and quick shutdown capability.

---

### REPO-WEBAPP-REQ-4: Background Mode with Persistence

REPO-WEBAPP-REQ-4.1: When `make web-background` is invoked, the system shall start the webapp, detach from the terminal, and return immediately to the shell prompt.

REPO-WEBAPP-REQ-4.2: When the webapp runs in background mode, the system shall persist stdout and stderr to a log file.

REPO-WEBAPP-REQ-4.3: When the terminal session ends, the system shall continue running the background webapp.

REPO-WEBAPP-REQ-4.4: When `make web-down` is invoked, the system shall terminate the background webapp and preserve the log file.

**Acceptance Criteria:**

- **Given** the terminal is interactive
  **When** `make web-background` is invoked
  **Then** the command returns immediately to the shell prompt
  **And** a confirmation message indicates the webapp started
  **And** the webapp continues running after the command completes

- **Given** `make web-background` was invoked
  **When** the developer checks the log file location
  **Then** a log file exists at `.webapp.log`
  **And** the log file contains stdout and stderr from all processes

- **Given** the webapp is running in background mode
  **When** the terminal session ends (logout, close)
  **Then** the webapp continues running

- **Given** the webapp is running in background mode
  **When** `make web-down` is invoked
  **Then** all webapp processes are terminated
  **And** the log file is preserved (not deleted)

**Rationale**: Some workflows require the webapp running while the terminal is used for other tasks (running tests, git operations, etc.).

---

### REPO-WEBAPP-REQ-5: No Orphan Processes

REPO-WEBAPP-REQ-5.1: When any stop operation completes (explicit `make web-down`, Ctrl+C in foreground, or terminal closure), the system shall ensure zero webapp-related processes remain running.

REPO-WEBAPP-REQ-5.2: When the webapp is stopped, the system shall release all ports previously used by the webapp.

REPO-WEBAPP-REQ-5.3: When the terminal is forcibly closed in foreground mode, the system shall terminate all webapp processes via process group termination.

**Acceptance Criteria:**

- **Given** the webapp is running in foreground mode
  **When** the user presses Ctrl+C
  **Then** after 5 seconds, zero webapp processes remain
  **And** all ports previously used by the webapp are available

- **Given** the webapp is running in background mode
  **When** `make web-down` is invoked
  **Then** after 5 seconds, zero webapp processes remain
  **And** all ports previously used by the webapp are available

- **Given** the webapp is running in foreground mode
  **When** the terminal is forcibly closed (kill terminal emulator)
  **Then** all webapp processes are terminated (via process group)

**Rationale**: Orphan processes cause port conflicts on next start and consume system resources indefinitely.

---

### REPO-WEBAPP-REQ-6: Implementation-Agnostic Process Discovery

REPO-WEBAPP-REQ-6.1: When the system identifies webapp processes, the system shall use process relationship (process tree), not hardcoded ports or process names.

REPO-WEBAPP-REQ-6.2: If the webapp configuration changes port numbers, the system shall correctly identify and terminate all processes without requiring Makefile changes.

REPO-WEBAPP-REQ-6.3: If turborepo adds new packages that spawn additional processes, the system shall correctly identify and terminate all processes without requiring Makefile changes.

**Acceptance Criteria:**

- **Given** the webapp configuration changes port numbers
  **When** the webapp is started and then `make web-down` is invoked
  **Then** all processes are correctly identified and terminated
  **And** no Makefile changes are required

- **Given** turborepo adds a new package that spawns additional processes
  **When** the webapp is started and then `make web-down` is invoked
  **Then** all processes including the new package's processes are terminated
  **And** no Makefile changes are required

- **Given** the webapp is running
  **When** process discovery is performed
  **Then** processes are identified by their relationship (process tree), not by port numbers

**Rationale**: Hardcoding ports (e.g., 3001, 5173) creates maintenance burden when configurations change and may miss dynamically allocated ports.

---

## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| `make web-down` with nothing running | Completes successfully, no error output |
| `make web` when ports are occupied by unrelated process | Fails with clear error message from turborepo, does not kill unrelated process |
| `make web-background` called twice rapidly | First instance stopped, second instance starts cleanly |
| Child process crashes during runtime | Other processes continue; crash visible in logs |
| Parent process crashes during runtime | Children are terminated (process group behavior) |
| `make web` during `make web-down` execution | Clean start after web-down completes (sequential make behavior) |
| Log file grows very large (>1GB) | Handled by filesystem; not truncated automatically |
| Disk full during background logging | Webapp continues running; log writes may fail |
| SIGTERM ignored by stuck process | SIGKILL sent after grace period (e.g., 3 seconds) |
| `make web` on system without required dependencies | Clear error message indicating missing dependency |
| Multiple developers on same machine, different directories | Each instance tracked independently by its working directory |

---

## Interface Contract

The system shall provide the following make targets:

| Make Target | Behavior |
|-------------|----------|
| `make web` | Stop existing, start foreground, block until Ctrl+C |
| `make web-background` | Stop existing, start background, return immediately |
| `make web-down` | Stop all webapp processes, idempotent |
| `make web-status` | Report whether webapp is running (optional) |
| `make web-logs` | Tail background log file (optional) |

---

## Process Group Strategy

The recommended approach for implementation-agnostic process management uses **process groups** (pgrp):

1. **On Start**: Launch the parent process as a process group leader
2. **On Stop**: Send signals to the entire process group, terminating all descendants
3. **On Ctrl+C**: The shell's default behavior sends SIGINT to the foreground process group

This approach:
- Does not require knowing port numbers
- Does not require tracking individual PIDs
- Automatically includes any new child processes spawned by turborepo
- Works regardless of configuration changes

---

## Notes

- **Signal Handling**: SIGTERM should be sent first, followed by SIGKILL after a grace period. This allows processes to clean up gracefully.
- **Process Group vs PID**: Tracking the process group ID (PGID) is more robust than tracking individual PIDs because it captures all descendants automatically.
- **Portability**: The solution works on Linux and macOS. Process group semantics are POSIX-compliant.
- **Log Rotation**: Log rotation is out of scope for this specification. Long-running background instances may accumulate large logs.
- **Dependency on `bun` and `turbo`**: The specification assumes these are installed and available in PATH.
