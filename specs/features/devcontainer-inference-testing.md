# Devcontainer Inference Testing

## Overview

Extends the devcontainer test infrastructure to validate that Claude Code and OpenCode agents can successfully perform inference, not just authenticate. This confirms the full agent stack is functional: installation → authentication → API connectivity → inference.

## Context

### Existing Infrastructure

**Authentication Testing (Stage [7/7]):**
- Location: `.devcontainer/tests/test-profile.sh`
- Validates credential mounting, JSON validity, and CLI responsiveness
- Uses `--help` flags only (no API calls)
- Always runs (free, fast)

**Gap Addressed:**
- Authentication tests confirm credentials are present and valid JSON
- They do NOT confirm agents can actually communicate with APIs
- Workshop attendees need confirmation that full inference stack works

### Inference Testing (Stage [8/8])

New optional testing stage that makes minimal API calls to validate end-to-end functionality.

## Requirements

### Functional Requirements

**REQ-INF-1: Profile-Specific Testing**
- `claude-code` / `claude-code-standard`: Test only Claude Code
- `opencode`: Test only OpenCode
- `both-agents`: Test both agents in parallel

**REQ-INF-2: Minimal API Calls**
- Use simple "Say hello world" prompts
- Validate response contains "hello" (case-insensitive)
- Minimize token consumption and cost

**REQ-INF-3: Optional Execution**
- Default: Inference tests run after all other tests pass
- `SKIP_INFERENCE_TESTS=true`: Skip inference tests entirely
- Recommended for CI to avoid credit consumption

**REQ-INF-4: Graceful Degradation**
- Missing credentials: Skip test with warning (exit 0)
- Invalid credentials or API errors: Fail test (exit 1)
- Unexpected but successful response: Warn but pass

**REQ-INF-5: Clear Output**
- Show actual API commands being run
- Display agent responses in test logs
- Report errors with actionable debugging info

### Non-Functional Requirements

**REQ-INF-6: Performance**
- 30-second timeout per agent
- Parallel execution for both-agents profile
- Total stage time < 35 seconds (both agents)

**REQ-INF-7: Cost Control**
- Cost per test run: ~$0.0001 USD (negligible for development)
- CI should skip by default to avoid accumulation
- User explicitly opts in for paid testing

**REQ-INF-8: Security**
- Do not expose credential contents in logs
- Agent responses are logged (but only "Hello world")
- Same security patterns as authentication tests

## Implementation

### Test Functions

**Claude Code Inference:**
```bash
test_claude_inference() {
    # Check credentials exist
    if [ ! -f ~/.claude/.credentials.json ]; then
        return 1  # Skip
    fi

    # Run inference
    RESPONSE=$(timeout 30s claude -p "Say hello world" 2>&1)

    # Validate response
    if echo "$RESPONSE" | grep -qi "hello"; then
        return 0  # Pass
    else
        return 2  # Error
    fi
}
```

**OpenCode Inference:**
```bash
test_opencode_inference() {
    # Check credentials exist
    if [ ! -f ~/.local/share/opencode/auth.json ]; then
        return 1  # Skip
    fi

    # Run inference
    RESPONSE=$(timeout 30s opencode run "Say hello world" 2>&1)

    # Validate response
    if echo "$RESPONSE" | grep -qi "hello"; then
        return 0  # Pass
    else
        return 2  # Error
    fi
}
```

### Return Codes

- `0`: Test passed (inference successful)
- `1`: Test skipped (credentials missing) - warning but not failure
- `2`: Test failed (API error or malformed response) - test failure

### Parallel Execution

For `both-agents` profile, both tests run concurrently:
```bash
(test_claude_inference; echo $? > /tmp/claude_inf_result) &
(test_opencode_inference; echo $? > /tmp/opencode_inf_result) &
wait
```

Results are aggregated and reported together.

## Usage

### Run with Inference Tests (Default)

```bash
cd .devcontainer/tests
./test-profile.sh claude-code
```

Output:
```
[8/8] Testing agent inference capabilities...
  Note: This will make minimal API calls and consume small amounts of credits
  Testing Claude Code inference...
    Running: claude -p "Say hello world"
    PASS: Inference successful
    Response: Hello world.

  Inference tests passed!
```

### Skip Inference Tests

```bash
SKIP_INFERENCE_TESTS=true ./test-profile.sh claude-code
```

Output:
```
[8/8] Skipping inference tests (SKIP_INFERENCE_TESTS=true)
```

### Missing Credentials

```bash
./test-profile.sh claude-code
# (when credentials don't exist)
```

Output:
```
[8/8] Testing agent inference capabilities...
  Testing Claude Code inference...
    SKIP: No credentials found

  Inference tests skipped (1 agent(s) without credentials)
```

### Both Agents

```bash
./test-profile.sh both-agents
```

Output:
```
[8/8] Testing agent inference capabilities...
  Testing Claude Code inference...
    Running: claude -p "Say hello world"
    PASS: Inference successful
    Response: Hello world.
  Testing OpenCode inference...
    Running: opencode run "Say hello world"
    PASS: Inference successful
    Response: <|begin_of_box|>Hello world<|end_of_box|>

  Inference tests passed!
```

## Edge Cases

| Scenario | Behavior | Exit Code | Test Result |
|----------|----------|-----------|-------------|
| No credentials | Skip with warning | 0 | Pass (skipped) |
| Invalid credentials | Error with message | 1 | Fail |
| Network timeout | Error after 30s | 1 | Fail |
| API rate limit | Error with API message | 1 | Fail |
| Malformed response | Warning with actual response | 0 | Pass with warning |
| Both agents missing creds | Both skipped | 0 | Pass (skipped) |
| One succeeds, one fails | Error shows which failed | 1 | Fail |

## Cost Analysis

### Per-Test Credit Consumption

**Claude Code (Anthropic):**
- Input: ~10 tokens ("Say hello world" + system)
- Output: ~5 tokens ("Hello world.")
- Cost: ~$0.00003 (Sonnet 4.5 pricing)

**OpenCode (OpenRouter):**
- Input: ~10 tokens
- Output: ~10 tokens (includes formatting tags)
- Cost: ~$0.00001 (varies by selected model)

**Total per run:**
- Single agent: ~$0.00003
- Both agents: ~$0.00005

**Accumulation:**
- 10 local test runs: ~$0.0005
- 100 CI runs (if enabled): ~$0.005
- Annual accumulation (daily CI): ~$2

**Recommendation:** Skip in CI to avoid unnecessary costs.

## Integration with Existing Tests

### Test Flow

1. **[1/5]** Build devcontainer
2. **[2/5]** Test tool availability
3. **[3/5]** Test project dependencies
4. **[4/5]** Test profile-specific features
5. **[5/6]** Test webapp lifecycle
6. **[6/6]** Test devtools infrastructure
7. **[7/7]** Test authentication mounting ← Free, always run
8. **[8/8]** Test inference capabilities ← **NEW**, paid, opt-in

### Philosophy

**Authentication tests (Stage [7/7]):**
- Validate infrastructure is set up correctly
- Confirm credentials are mounted and parseable
- Free (no API calls)
- Fast (< 5 seconds)
- Always run

**Inference tests (Stage [8/8]):**
- Validate full agent functionality end-to-end
- Confirm API connectivity and valid credentials
- Paid (minimal API calls)
- Moderate speed (< 30 seconds)
- Optional (skip in CI)

## Success Criteria

- ✅ Inference tests validate actual API calls
- ✅ Environment variable control (SKIP_INFERENCE_TESTS)
- ✅ Profile-specific testing (only installed agents)
- ✅ Parallel execution for both-agents
- ✅ Clear, informative output with actual responses
- ✅ Graceful handling of missing credentials
- ✅ Reasonable timeouts prevent hanging
- ✅ CI-friendly (can be disabled)

## Workshop Value

For workshop attendees, inference tests provide:

1. **Confidence**: Confirmation that agents fully work, not just installed
2. **Debugging**: Clear error messages if API connectivity fails
3. **Validation**: End-to-end test of the complete agent stack
4. **Optional**: Can be skipped if API keys not yet configured

Attendees can run full tests after setting up credentials to validate their environment is production-ready.

## Future Enhancements

Potential expansions (not currently planned):

- **Advanced prompts**: Test code generation, file reading, etc.
- **Metrics collection**: Track response times, token counts
- **Retry logic**: Handle transient API failures gracefully
- **Model selection**: Test different models (Opus, Haiku, etc.)
- **Structured output**: Validate JSON responses, tool calls
- **Cost tracking**: Log actual costs per test run

## Related Documentation

- [Devcontainer Authentication Testing](devcontainer-auth-testing.md) - Stage [7/7] specification
- `.devcontainer/tests/test-profile.sh` - Implementation
- `.gitlab-ci.yml` - CI configuration (uses different testing approach)
