---
feature: Devcontainer Authentication Testing
identifier: REPO-DEVAUTH
status: complete
questions: []
---

# Devcontainer Authentication Testing Specification

## Summary

This specification defines behavioral requirements for testing AI agent authentication within devcontainer profiles. The test infrastructure validates that credentials are properly mounted, credential files have correct structure, and agents can authenticate at runtime without exposing implementation details. This ensures workshop attendees can use devcontainer profiles with Claude Code and OpenCode immediately after container launch.

This specification extends the existing devcontainer testing infrastructure defined in `devcontainer-testing.md` by adding authentication validation as Stage [6/6] of the test suite.

## Actors

- **Developer**: Invokes devcontainer tests to validate authentication setup
- **Workshop Attendee**: Launches devcontainer and expects working agent authentication
- **Devcontainer Profile**: Mounts host authentication directories into container
- **Test Infrastructure**: Validates mount points, credential structure, and runtime authentication
- **AI Agent CLI**: Claude Code or OpenCode command-line interface

## Configuration Reference

| Element | Location | Purpose |
|---------|----------|---------|
| Claude Code Credentials | `~/.claude/.credentials.json` | Anthropic API authentication (Linux) |
| Claude Code Settings | `~/.claude/settings.json` | User preferences and configuration |
| Claude Code Global Instructions | `~/.claude/CLAUDE.md` | User-defined system prompts |
| OpenCode Authentication | `~/.local/share/opencode/auth.json` | OpenRouter API key storage |
| OpenCode Config | `~/.config/opencode/opencode.json` | Application configuration |
| OpenCode Storage | `~/.local/share/opencode/storage/` | Session data and history |
| Test Execution Directory | Stage [6/6] in test-profile.sh | Integration with existing test flow |

## Requirements

All requirements follow EARS (Easy Approach to Requirements Syntax) notation.

### REPO-DEVAUTH-REQ-1: Mount Verification

REPO-DEVAUTH-REQ-1.1: When a Claude Code profile is tested, the system shall verify that `~/.claude` is mounted and accessible.

REPO-DEVAUTH-REQ-1.2: When an OpenCode profile is tested, the system shall verify that `~/.config/opencode` is mounted and accessible.

REPO-DEVAUTH-REQ-1.3: When an OpenCode profile is tested, the system shall verify that `~/.local/share/opencode` is mounted and accessible.

REPO-DEVAUTH-REQ-1.4: When a both-agents profile is tested, the system shall verify that all authentication directories for both agents are mounted.

REPO-DEVAUTH-REQ-1.5: If a required mount is missing, the test shall emit a warning message but not fail the test.

**Acceptance Criteria:**

- **Given** the claude-code profile is being tested
  **When** the mount verification step runs
  **Then** the system confirms `~/.claude` directory exists in the container

- **Given** the opencode profile is being tested
  **When** the mount verification step runs
  **Then** the system confirms both `~/.config/opencode` and `~/.local/share/opencode` exist

- **Given** the both-agents profile is being tested
  **When** the mount verification step runs
  **Then** the system confirms all mount points for both Claude Code and OpenCode exist

- **Given** a required mount directory is missing
  **When** the verification step runs
  **Then** the output displays "WARNING: [directory] not mounted - authentication may not work"

---

### REPO-DEVAUTH-REQ-2: Credential File Structure Validation

REPO-DEVAUTH-REQ-2.1: When a Claude Code profile is tested, if `~/.claude/.credentials.json` exists, the system shall validate it is a parseable JSON file.

REPO-DEVAUTH-REQ-2.2: When an OpenCode profile is tested, if `~/.local/share/opencode/auth.json` exists, the system shall validate it is a parseable JSON file.

REPO-DEVAUTH-REQ-2.3: When credential files do not exist, the system shall emit a warning message indicating the user needs to authenticate.

REPO-DEVAUTH-REQ-2.4: The system shall not log, display, or expose the contents of credential files.

REPO-DEVAUTH-REQ-2.5: When credential files are malformed JSON, the system shall report a validation error with remediation instructions.

**Acceptance Criteria:**

- **Given** `~/.claude/.credentials.json` exists in the container
  **When** the credential validation step runs
  **Then** the system confirms the file is valid JSON without displaying its contents

- **Given** `~/.local/share/opencode/auth.json` exists in the container
  **When** the credential validation step runs
  **Then** the system confirms the file is valid JSON without displaying its contents

- **Given** a required credential file does not exist
  **When** the credential validation step runs
  **Then** the output displays "WARNING: Credentials not found. Run '[agent-command]' to authenticate"

- **Given** a credential file contains malformed JSON
  **When** the credential validation step runs
  **Then** the test fails with message "ERROR: Malformed credential file. Delete and re-authenticate."

- **Given** any credential validation runs
  **When** test output is reviewed
  **Then** API keys, tokens, or credential contents are never displayed

---

### REPO-DEVAUTH-REQ-3: Runtime Authentication Testing

REPO-DEVAUTH-REQ-3.1: When a Claude Code profile is tested, the system shall verify that `claude --help` executes without authentication errors.

REPO-DEVAUTH-REQ-3.2: When an OpenCode profile is tested, the system shall verify that `opencode --help` executes without errors.

REPO-DEVAUTH-REQ-3.3: The runtime authentication test shall complete in under 5 seconds per agent.

REPO-DEVAUTH-REQ-3.4: When credentials are missing or invalid, the runtime test shall emit a warning but not fail the test.

REPO-DEVAUTH-REQ-3.5: The runtime authentication test shall not make actual API calls or consume credits.

**Acceptance Criteria:**

- **Given** Claude Code credentials are valid
  **When** `claude --help` is executed in the test
  **Then** the command succeeds and displays help text

- **Given** OpenCode credentials are valid
  **When** `opencode --help` is executed in the test
  **Then** the command succeeds and displays help text

- **Given** either agent CLI test is running
  **When** the test measures execution time
  **Then** the command completes in under 5 seconds

- **Given** credentials are missing for an agent
  **When** the runtime authentication test runs
  **Then** the output displays "WARNING: [Agent] may require authentication. Run '[command]' to authenticate."

- **Given** any agent runtime test executes
  **When** the test completes
  **Then** no API calls are made and no credits are consumed

---

### REPO-DEVAUTH-REQ-4: Secure Profile Firewall Compatibility

REPO-DEVAUTH-REQ-4.1: When the claude-code secure profile is tested, the authentication test shall verify that firewall rules do not block authentication.

REPO-DEVAUTH-REQ-4.2: When testing the secure profile, the system shall confirm that allowed authentication domains are reachable.

REPO-DEVAUTH-REQ-4.3: If firewall rules interfere with authentication, the test shall report a configuration error.

**Acceptance Criteria:**

- **Given** the claude-code secure profile is being tested
  **When** the authentication test runs
  **Then** authentication-related domains (api.anthropic.com) are verified as reachable

- **Given** the secure profile firewall is active
  **When** authentication tests run
  **Then** `claude --help` succeeds without network errors

- **Given** firewall rules block authentication domains
  **When** the test runs
  **Then** the test fails with message "ERROR: Firewall blocking authentication. Review firewall rules."

---

### REPO-DEVAUTH-REQ-5: Missing Credentials User Guidance

REPO-DEVAUTH-REQ-5.1: When credentials are missing for Claude Code, the system shall display instructions to run `claude` to authenticate.

REPO-DEVAUTH-REQ-5.2: When credentials are missing for OpenCode, the system shall display instructions to run `opencode auth` to authenticate.

REPO-DEVAUTH-REQ-5.3: When mount directories are missing, the system shall provide instructions to create host directories before mounting.

REPO-DEVAUTH-REQ-5.4: The user guidance messages shall include the exact commands needed to resolve the issue.

**Acceptance Criteria:**

- **Given** Claude Code credentials are missing
  **When** the authentication test runs
  **Then** the output includes "Run 'claude' to authenticate with Anthropic"

- **Given** OpenCode credentials are missing
  **When** the authentication test runs
  **Then** the output includes "Run 'opencode auth' to set up OpenRouter API key"

- **Given** a mount directory does not exist on the host
  **When** the test detects the missing mount
  **Then** the output includes "Create directory on host: mkdir -p [directory-path]"

- **Given** any missing credential guidance is displayed
  **When** the user reviews the output
  **Then** all commands are copy-pasteable and include no placeholders

---

### REPO-DEVAUTH-REQ-6: Integration with Existing Test Infrastructure

REPO-DEVAUTH-REQ-6.1: The authentication testing shall be integrated as Stage [6/6] in the existing test-profile.sh script.

REPO-DEVAUTH-REQ-6.2: The authentication tests shall run after devtools infrastructure tests complete.

REPO-DEVAUTH-REQ-6.3: When authentication tests fail, the system shall continue to test completion and report all failures at the end.

REPO-DEVAUTH-REQ-6.4: The authentication test logs shall be included in the same test log file as other infrastructure tests.

**Acceptance Criteria:**

- **Given** a devcontainer profile test is running
  **When** Stage [5/6] (webapp lifecycle) completes
  **Then** Stage [6/6] (authentication testing) begins automatically

- **Given** Stage [6/6] authentication testing is running
  **When** tests execute
  **Then** all output is appended to the profile test log file

- **Given** an authentication test fails
  **When** the test suite completes
  **Then** the failure is reported in the final summary without stopping other tests

- **Given** the test suite completes
  **When** reviewing the log file
  **Then** authentication test results appear in the [6/6] section

---

### REPO-DEVAUTH-REQ-7: Profile-Specific Test Execution

REPO-DEVAUTH-REQ-7.1: When testing the claude-code profile, the system shall test only Claude Code authentication.

REPO-DEVAUTH-REQ-7.2: When testing the claude-code-standard profile, the system shall test only Claude Code authentication.

REPO-DEVAUTH-REQ-7.3: When testing the opencode profile, the system shall test only OpenCode authentication.

REPO-DEVAUTH-REQ-7.4: When testing the both-agents profile, the system shall test both Claude Code and OpenCode authentication.

REPO-DEVAUTH-REQ-7.5: The system shall skip authentication tests for agents not installed in the current profile.

**Acceptance Criteria:**

- **Given** the claude-code profile is being tested
  **When** authentication tests run
  **Then** only Claude Code authentication is validated

- **Given** the opencode profile is being tested
  **When** authentication tests run
  **Then** only OpenCode authentication is validated

- **Given** the both-agents profile is being tested
  **When** authentication tests run
  **Then** both Claude Code and OpenCode authentication are validated

- **Given** an agent is not installed in the current profile
  **When** the test attempts to validate that agent
  **Then** the test is skipped with message "Skipping [agent] - not installed in this profile"

---

### REPO-DEVAUTH-REQ-8: Non-Intrusive Validation

REPO-DEVAUTH-REQ-8.1: The authentication tests shall not modify credential files.

REPO-DEVAUTH-REQ-8.2: The authentication tests shall not modify user configuration files.

REPO-DEVAUTH-REQ-8.3: The authentication tests shall not initiate interactive authentication flows.

REPO-DEVAUTH-REQ-8.4: The authentication tests shall not make API calls that consume user credits or quotas.

**Acceptance Criteria:**

- **Given** credential files exist before testing
  **When** authentication tests complete
  **Then** credential file contents and modification times are unchanged

- **Given** configuration files exist before testing
  **When** authentication tests complete
  **Then** configuration file contents are unchanged

- **Given** any authentication test runs
  **When** the test executes
  **Then** no interactive prompts are displayed to the user

- **Given** valid credentials exist
  **When** authentication tests run
  **Then** no API calls are made and user quota remains unchanged

---

### REPO-DEVAUTH-REQ-9: Fast Execution

REPO-DEVAUTH-REQ-9.1: The complete authentication test suite for a single agent shall complete in under 10 seconds.

REPO-DEVAUTH-REQ-9.2: When testing the both-agents profile, authentication tests for both agents shall complete in under 15 seconds.

REPO-DEVAUTH-REQ-9.3: The authentication tests shall run in parallel when validating multiple agents in the both-agents profile.

**Acceptance Criteria:**

- **Given** a single-agent profile is being tested
  **When** authentication tests execute
  **Then** the total execution time is under 10 seconds

- **Given** the both-agents profile is being tested
  **When** authentication tests execute
  **Then** the total execution time is under 15 seconds

- **Given** the both-agents profile is being tested
  **When** authentication tests run
  **Then** Claude Code and OpenCode tests execute concurrently

---

### REPO-DEVAUTH-REQ-10: Error Message Clarity

REPO-DEVAUTH-REQ-10.1: When validation errors occur, the system shall provide clear, actionable error messages.

REPO-DEVAUTH-REQ-10.2: Error messages shall distinguish between missing mounts, missing credentials, and malformed credentials.

REPO-DEVAUTH-REQ-10.3: When multiple authentication issues exist, the system shall report all issues, not just the first.

**Acceptance Criteria:**

- **Given** a mount directory is missing
  **When** the test runs
  **Then** the error clearly identifies which directory is missing and how to create it

- **Given** a credential file is malformed
  **When** the test runs
  **Then** the error identifies the specific file and suggests deletion and re-authentication

- **Given** both mount and credential issues exist
  **When** the test completes
  **Then** all issues are reported in the summary, not just the first encountered

---

## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| Mount directory exists but is empty | Warning: "Credentials directory mounted but empty. Run '[command]' to authenticate" |
| Credential file has incorrect permissions | Warning: "Credential file permissions may be too permissive (should be 600)" |
| Both valid and invalid credential files | Test reports which files are valid and which are malformed |
| Agent binary not in PATH | Test skips runtime validation with message "Agent binary not found - skipping runtime test" |
| Credential file is valid JSON but missing required fields | Warning: "Credential file structure may be incomplete. Re-authenticate if errors occur" |
| Network timeout when testing firewall compatibility | Test fails with "Network timeout - check firewall rules or network connectivity" |
| Symlinked credential directories | Test validates the symlink target, not the symlink itself |
| Credential files owned by different user | Warning: "Credential file owned by [user] - may cause permission issues" |
| Multiple credential files in directory | Test validates only the expected credential file names |
| Test runs without credential files ever created | Warning emitted, test passes, clear guidance provided |
| Host mount directory deleted after container start | Test reports missing mount with recovery instructions |
| Credential file created during test execution | Test detects and validates the new credential file |

---

## Test Verification Matrix

| Requirement | Verification Method |
|-------------|---------------------|
| REPO-DEVAUTH-REQ-1: Mount Verification | Check directory existence with `[ -d ~/.claude ]` |
| REPO-DEVAUTH-REQ-2: Credential File Structure | Parse JSON with `jq` without displaying contents |
| REPO-DEVAUTH-REQ-3: Runtime Authentication | Execute `claude --help` and `opencode --help` |
| REPO-DEVAUTH-REQ-4: Firewall Compatibility | Verify network access to auth domains in secure profile |
| REPO-DEVAUTH-REQ-5: User Guidance | Validate presence of exact command strings in output |
| REPO-DEVAUTH-REQ-6: Test Infrastructure Integration | Execute test-profile.sh and verify Stage [6/6] runs |
| REPO-DEVAUTH-REQ-7: Profile-Specific Execution | Verify correct agent tests run for each profile |
| REPO-DEVAUTH-REQ-8: Non-Intrusive Validation | Compare credential file hashes before/after test |
| REPO-DEVAUTH-REQ-9: Fast Execution | Measure execution time with `time` command |
| REPO-DEVAUTH-REQ-10: Error Message Clarity | Review test output for specific error scenarios |

---

## Implementation Guidance

### Test Script Location

Add authentication tests to Stage [6/6] in `.devcontainer/tests/test-profile.sh`, immediately after the devtools infrastructure tests that currently occupy stage [6/6]. Renumber devtools tests to [6/6] and authentication to [7/7], or integrate authentication validation within the existing [6/6] infrastructure validation section.

### Recommended Test Flow

1. Detect which agents are installed in the current profile
2. For each installed agent:
   - Verify mount directories exist
   - Check credential file existence (warn if missing)
   - Validate credential file structure (fail if malformed)
   - Test CLI execution with `--help` flag
3. Aggregate and report all warnings and errors
4. Exit with appropriate status code

### Credential Validation Pattern

```bash
# Example: Validate Claude Code credentials without exposing contents
if [ -f ~/.claude/.credentials.json ]; then
    if jq empty ~/.claude/.credentials.json 2>/dev/null; then
        echo "  PASS: Claude Code credentials valid JSON"
    else
        echo "  ERROR: Claude Code credentials malformed JSON"
        exit 1
    fi
else
    echo "  WARNING: Claude Code credentials not found"
    echo "  Run 'claude' to authenticate with Anthropic"
fi
```

### Runtime Test Pattern

```bash
# Example: Test agent CLI without making API calls
if timeout 5s claude --help >/dev/null 2>&1; then
    echo "  PASS: Claude Code CLI executable"
else
    echo "  WARNING: Claude Code CLI not responding"
fi
```

### Parallel Testing for Both-Agents Profile

When testing the both-agents profile, run agent validations concurrently:

```bash
# Example: Parallel validation
(test_claude_auth) &
CLAUDE_PID=$!
(test_opencode_auth) &
OPENCODE_PID=$!
wait $CLAUDE_PID $OPENCODE_PID
```

---

## Notes

- **Security**: Never log, display, or transmit credential file contents in test output
- **Workshop Context**: Authentication tests are especially critical for workshop attendees who need working environments immediately
- **Fail-Safe**: Missing credentials should warn, not fail, since users can authenticate after container launch
- **Performance**: Keep tests fast to avoid slowing down the overall test suite execution time
- **Portability**: Tests should work identically on Linux and macOS hosts
- **Idempotency**: Tests must be safe to run repeatedly without side effects
- **Integration**: This extends the existing 5-stage test flow defined in `devcontainer-testing.md`
