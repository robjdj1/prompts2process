# Inference Testing Quick Reference

## Overview

Stage [8/8] of the devcontainer test suite validates that agents can perform actual inference (API calls), not just authenticate. This confirms the complete agent stack is functional.

## Usage

### Run All Tests (Including Inference)

```bash
cd .devcontainer/tests
./test-profile.sh claude-code
```

This will run all 8 stages, including inference testing. Stage [8/8] will make minimal API calls.

### Skip Inference Tests

```bash
SKIP_INFERENCE_TESTS=true ./test-profile.sh claude-code
```

Recommended for:
- CI/CD pipelines (avoid credit consumption)
- Testing without valid API credentials
- Quick validation runs

### Test Different Profiles

```bash
# Claude Code only
./test-profile.sh claude-code

# OpenCode only
./test-profile.sh opencode

# Both agents (parallel inference tests)
./test-profile.sh both-agents
```

## Expected Output

### With Valid Credentials

```
[8/8] Testing agent inference capabilities...
  Note: This will make minimal API calls and consume small amounts of credits
  Testing Claude Code inference...
    Running: claude -p "Say hello world"
    PASS: Inference successful
    Response: Hello world.

  Inference tests passed!
```

### Without Credentials

```
[8/8] Testing agent inference capabilities...
  Testing Claude Code inference...
    SKIP: No credentials found

  Inference tests skipped (1 agent(s) without credentials)
```

### Skipped

```
[8/8] Skipping inference tests (SKIP_INFERENCE_TESTS=true)
```

## Cost Information

Each inference test run consumes minimal credits:

- **Claude Code**: ~$0.00003 per test
- **OpenCode**: ~$0.00001 per test
- **Both agents**: ~$0.00005 per test

This is negligible for local development but can accumulate in CI if run frequently.

## Troubleshooting

### Test Fails with "Inference failed"

**Possible causes:**
- Invalid or expired credentials
- API connectivity issues
- Rate limiting (rare for hello world prompts)

**Solutions:**
1. Check credential files exist:
   - Claude Code: `~/.claude/.credentials.json`
   - OpenCode: `~/.local/share/opencode/auth.json`
2. Re-authenticate:
   - Claude Code: `claude logout && claude`
   - OpenCode: `opencode auth`
3. Test API manually:
   - Claude Code: `claude -p "test"`
   - OpenCode: `opencode run "test"`

### Test Hangs

Inference tests have a 30-second timeout. If they hang longer:
1. Check network connectivity
2. Verify firewall rules (especially for `claude-code` secure profile)
3. Test API endpoints manually

### Unexpected Response Warning

If the agent responds but doesn't include "hello":
- The test passes but logs a warning
- Check the actual response in test logs
- May indicate API issues or rate limiting

## Architecture

### Return Codes

Functions use specific return codes:
- `0`: Success (inference worked)
- `1`: Skipped (credentials missing) - not a failure
- `2`: Error (API call failed) - test fails

### Parallel Execution

For `both-agents` profile:
- Both tests run concurrently
- Results are aggregated
- Total time < 35 seconds (vs ~60 seconds sequential)

### Security

- Credential contents are never logged
- Only agent responses are logged (just "Hello world")
- Same security patterns as Stage [7/7] auth tests

## Integration with CI

The test-profile.sh script is for **local use only**. GitLab CI uses direct docker commands for smoke testing.

If integrating inference tests into CI:
1. Set `SKIP_INFERENCE_TESTS=true` by default
2. Create manual-only jobs for inference validation
3. Monitor credit consumption

## Related Documentation

- Full specification: `../../specs/features/devcontainer-inference-testing.md`
- Authentication testing: `../../specs/features/devcontainer-auth-testing.md`
- Test script: `./test-profile.sh`
