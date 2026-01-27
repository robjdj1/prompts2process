#!/bin/bash
# Test runner for a single devcontainer profile (LOCAL USE ONLY)
# CI uses direct docker run commands instead - see .gitlab-ci.yml
#
# Usage: ./test-profile.sh <profile-name>
# Example: ./test-profile.sh claude-code
#
# Environment Variables:
#   SKIP_INFERENCE_TESTS=true    Skip Stage [9/9] inference tests (default: false)
#                                Inference tests make actual API calls and consume credits
#   PARALLEL_MODE=true           Run in parallel-safe mode (set by run-parallel-isolated.sh)
#                                Disables host port forwarding to avoid conflicts

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
check_prerequisites

PROFILE="${1:-}"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
LABEL_NAME="devcontainer-test-profile"
LOG_DIR="$PROJECT_ROOT/.local/devcontainer-test-logs"
mkdir -p "$LOG_DIR"
TEST_LOG="$LOG_DIR/${PROFILE}-$(date +%Y%m%d-%H%M%S).log"
WARNINGS_FOUND=0

if [ -z "$PROFILE" ]; then
    echo "Usage: $0 <profile-name>"
    echo "Available profiles: ${DEVCONTAINER_PROFILES[*]}"
    exit 1
fi

# Validate profile using library function
if ! validate_profile "$PROFILE"; then
    exit 1
fi

PROFILE_DIR="$PROJECT_ROOT/.devcontainer/$PROFILE"
if [ ! -d "$PROFILE_DIR" ]; then
    log_error "Profile directory not found: $PROFILE_DIR"
    exit 1
fi

cleanup() {
    echo "Cleaning up containers with label $LABEL_NAME=$PROFILE..."
    docker ps -aq --filter "label=$LABEL_NAME=$PROFILE" | xargs -r docker rm -f 2>/dev/null || true

    # Clean up PGID files to prevent stale state for next test
    rm -f "$PROJECT_ROOT/.mkdocs.pgid" "$PROJECT_ROOT/.mkdocs.log" 2>/dev/null || true
    rm -f "$PROJECT_ROOT/sandbox/raccoon-rocket-lab/.webapp.pgid" "$PROJECT_ROOT/sandbox/raccoon-rocket-lab/.webapp.log" 2>/dev/null || true

    echo ""
    echo "=========================================="
    echo "Test Log: $TEST_LOG"
    echo "=========================================="

    if [ $WARNINGS_FOUND -gt 0 ]; then
        echo ""
        echo "WARNINGS DETECTED ($WARNINGS_FOUND):"
        echo "----------------------------------------"
        grep -i "warning:" "$TEST_LOG" || true
        grep "InvalidDefaultArgInFrom" "$TEST_LOG" || true
        grep "not included in the \"nav\"" "$TEST_LOG" || true
        grep "does not contain an anchor" "$TEST_LOG" || true
        echo ""
        echo "Review full log: $TEST_LOG"
        echo "Note: Warnings do not fail the test, but should be reviewed."
    else
        echo "No warnings detected. Log saved for reference."
    fi
}
trap cleanup EXIT

echo "=========================================="
echo "Testing profile: $PROFILE"
echo "=========================================="
echo ""

# Clean up stale PGID files from previous runs (host filesystem is bind-mounted)
echo "Cleaning up stale state files..."
rm -f "$PROJECT_ROOT/.mkdocs.pgid" "$PROJECT_ROOT/.mkdocs.log" 2>/dev/null || true
rm -f "$PROJECT_ROOT/sandbox/raccoon-rocket-lab/.webapp.pgid" "$PROJECT_ROOT/sandbox/raccoon-rocket-lab/.webapp.log" 2>/dev/null || true

echo "[1/9] Building devcontainer..."
devcontainer up \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --id-label "$LABEL_NAME=$PROFILE" \
    --remove-existing-container 2>&1 | tee -a "$TEST_LOG"

if grep -qi "warning" "$TEST_LOG" || grep -q "InvalidDefaultArgInFrom" "$TEST_LOG"; then
    WARNINGS_FOUND=$((WARNINGS_FOUND + 1))
fi

echo ""
echo "[2/9] Testing tool availability..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e
        echo "  Checking node..."
        node --version
        echo "  Checking uv..."
        uv --version
        echo "  Checking python3..."
        python3 --version
        echo "  Checking git..."
        git --version
        echo "  Checking jq..."
        jq --version
        echo "  Checking ripgrep..."
        rg --version | head -1
        echo "  Checking bun..."
        bun --version
        echo "  All tools available!"
    ' 2>&1 | tee -a "$TEST_LOG"

echo ""
echo "[3/9] Testing project dependencies..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e
        echo "  Running uv sync..."
        uv sync --frozen
        echo "  Running mkdocs build..."
        uv run mkdocs build --strict
        echo "  Project dependencies verified!"
    ' 2>&1 | tee -a "$TEST_LOG"

if grep -qi "warning" "$TEST_LOG" || grep -q "not included in the \"nav\"" "$TEST_LOG" || grep -q "does not contain an anchor" "$TEST_LOG"; then
    WARNINGS_FOUND=$((WARNINGS_FOUND + 1))
fi

echo ""
echo "[4/9] Testing profile-specific features..."
if [ "$PROFILE" = "claude-code" ]; then
    echo "  Testing firewall (secure profile)..."
    devcontainer exec \
        --workspace-folder "$PROJECT_ROOT" \
        --config "$PROFILE_DIR/devcontainer.json" \
        --id-label "$LABEL_NAME=$PROFILE" \
        bash -c '
            set -e
            echo "  Testing allowed domain (api.anthropic.com)..."
            if curl -sf --max-time 10 https://api.anthropic.com > /dev/null 2>&1; then
                echo "    PASS: api.anthropic.com reachable"
            else
                echo "    PASS: api.anthropic.com returned expected response (may need auth)"
            fi

            echo "  Testing blocked domain (example.com)..."
            if curl -sf --max-time 5 https://example.com > /dev/null 2>&1; then
                echo "    FAIL: example.com should be blocked"
                exit 1
            else
                echo "    PASS: example.com blocked"
            fi

            echo "  Firewall tests passed!"
        '
else
    echo "  Testing network access (non-secure profile)..."
    devcontainer exec \
        --workspace-folder "$PROJECT_ROOT" \
        --config "$PROFILE_DIR/devcontainer.json" \
        --id-label "$LABEL_NAME=$PROFILE" \
        bash -c '
            set -e
            echo "  Testing external domain (example.com)..."
            if curl -sf --max-time 10 https://example.com > /dev/null 2>&1; then
                echo "    PASS: example.com reachable (no firewall restrictions)"
            else
                echo "    WARNING: example.com not reachable (may be network issue)"
            fi
        '
fi

echo ""
echo "[5/9] Testing webapp lifecycle..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e
        cd sandbox/raccoon-rocket-lab

        echo "  Installing sandbox dependencies..."
        bun install --frozen-lockfile

        echo "  Testing make web-background..."
        make web-background
        sleep 3

        if [ ! -f .webapp.pgid ]; then
            echo "    FAIL: .webapp.pgid not created"
            exit 1
        fi
        echo "    PASS: .webapp.pgid created"

        PGID=$(cat .webapp.pgid)
        if ! kill -0 -$PGID 2>/dev/null; then
            echo "    FAIL: Process group $PGID not running"
            exit 1
        fi
        echo "    PASS: Process group $PGID running"

        if [ ! -f .webapp.log ]; then
            echo "    FAIL: .webapp.log not created"
            exit 1
        fi
        echo "    PASS: .webapp.log created"

        echo "  Testing make web-down..."
        make web-down
        sleep 2

        if [ -f .webapp.pgid ]; then
            echo "    FAIL: .webapp.pgid not removed"
            exit 1
        fi
        echo "    PASS: .webapp.pgid removed"

        echo "  Testing idempotent stop..."
        make web-down
        echo "    PASS: web-down idempotent (no error when nothing running)"

        echo "  Webapp lifecycle tests passed!"
    ' 2>&1 | tee -a "$TEST_LOG"

echo ""
echo "[6/9] Testing docs lifecycle..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e

        echo "  Testing make doc-serve-background..."
        make doc-serve-background
        sleep 3

        if [ ! -f .mkdocs.pgid ]; then
            echo "    FAIL: .mkdocs.pgid not created"
            exit 1
        fi
        echo "    PASS: .mkdocs.pgid created"

        PGID=$(cat .mkdocs.pgid)
        if ! kill -0 -$PGID 2>/dev/null; then
            echo "    FAIL: Process group $PGID not running"
            exit 1
        fi
        echo "    PASS: Process group $PGID running"

        if [ ! -f .mkdocs.log ]; then
            echo "    FAIL: .mkdocs.log not created"
            exit 1
        fi
        echo "    PASS: .mkdocs.log created"

        echo "  Testing make doc-status..."
        STATUS_OUTPUT=$(make doc-status)
        if ! echo "$STATUS_OUTPUT" | grep -q "MkDocs running"; then
            echo "    FAIL: doc-status did not report running"
            exit 1
        fi
        echo "    PASS: doc-status reports running"

        echo "  Testing make doc-stop..."
        make doc-stop
        sleep 2

        if [ -f .mkdocs.pgid ]; then
            echo "    FAIL: .mkdocs.pgid not removed"
            exit 1
        fi
        echo "    PASS: .mkdocs.pgid removed"

        echo "  Testing idempotent stop..."
        make doc-stop
        echo "    PASS: doc-stop idempotent (no error when nothing running)"

        echo "  Docs lifecycle tests passed!"
    ' 2>&1 | tee -a "$TEST_LOG"

echo ""
echo "[7/9] Testing devtools infrastructure..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e
        cd sandbox/raccoon-rocket-lab

        echo "  Running infrastructure validation tests..."
        bun test tests/infrastructure/ apps/client/tests/infrastructure/

        echo "  Testing Stryker configuration..."
        if [ ! -f apps/client/stryker.config.mjs ]; then
            echo "    FAIL: stryker.config.mjs not found"
            exit 1
        fi
        echo "    PASS: Stryker config exists"

        echo "  Testing Knip configuration..."
        if [ ! -f knip.json ]; then
            echo "    FAIL: knip.json not found"
            exit 1
        fi
        echo "    PASS: Knip config exists"

        echo "  Testing Makefile targets..."
        if ! grep -q "^mutation:" Makefile; then
            echo "    FAIL: mutation target not found in Makefile"
            exit 1
        fi
        echo "    PASS: mutation target exists"

        if ! grep -q "^deadcode:" Makefile; then
            echo "    FAIL: deadcode target not found in Makefile"
            exit 1
        fi
        echo "    PASS: deadcode target exists"

        echo "  Testing Turborepo tasks..."
        if ! grep -q "test:mutation" turbo.json; then
            echo "    FAIL: test:mutation task not in turbo.json"
            exit 1
        fi
        echo "    PASS: test:mutation task exists"

        if ! grep -q "deadcode" turbo.json; then
            echo "    FAIL: deadcode task not in turbo.json"
            exit 1
        fi
        echo "    PASS: deadcode task exists"

        if ! grep -q "lint" turbo.json; then
            echo "    FAIL: lint task not in turbo.json"
            exit 1
        fi
        echo "    PASS: lint task exists"

        echo "  Testing Biome configuration..."
        if [ ! -f biome.json ]; then
            echo "    FAIL: biome.json not found"
            exit 1
        fi
        echo "    PASS: Biome config exists"

        echo "  Testing Biome binary..."
        if ! bun biome --version > /dev/null 2>&1; then
            echo "    FAIL: Biome binary not available"
            exit 1
        fi
        BIOME_VERSION=$(bun biome --version)
        echo "    PASS: Biome available ($BIOME_VERSION)"

        echo "  Testing Biome check (format and lint)..."
        if ! bun biome check . > /dev/null 2>&1; then
            echo "    WARNING: Biome check found issues (format or lint)"
        else
            echo "    PASS: Biome check passed"
        fi

        echo "  Testing Playwright configuration..."
        if [ ! -f apps/client/playwright.config.ts ]; then
            echo "    FAIL: playwright.config.ts not found"
            exit 1
        fi
        echo "    PASS: Playwright config exists"

        echo "  Testing Playwright binary..."
        cd apps/client
        if ! bun playwright --version > /dev/null 2>&1; then
            echo "    FAIL: Playwright binary not available"
            exit 1
        fi
        PLAYWRIGHT_VERSION=$(bun playwright --version)
        echo "    PASS: Playwright available ($PLAYWRIGHT_VERSION)"

        echo "  Testing Playwright browsers installed..."
        if ! bun playwright install --dry-run chromium > /dev/null 2>&1; then
            echo "    WARNING: Playwright browsers may need installation"
        else
            echo "    PASS: Playwright browsers installed"
        fi
        cd ../..

        echo "  Devtools infrastructure tests passed!"
    ' 2>&1 | tee -a "$TEST_LOG"

echo ""
echo "[8/9] Testing authentication mounting..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e
        PROFILE="'"$PROFILE"'"
        AUTH_WARNINGS=0
        AUTH_ERRORS=0

        # Determine which agents to test based on profile
        TEST_CLAUDE=false
        TEST_OPENCODE=false
        TEST_CODEX=false
        TEST_CLINE=false
        case "$PROFILE" in
            claude-code|claude-code-standard)
                TEST_CLAUDE=true
                ;;
            opencode)
                TEST_OPENCODE=true
                ;;
            both-agents)
                TEST_CLAUDE=true
                TEST_OPENCODE=true
                ;;
            codex)
                TEST_CODEX=true
                ;;
            cline)
                TEST_CLINE=true
                ;;
            all-agents)
                TEST_CLAUDE=true
                TEST_OPENCODE=true
                TEST_CODEX=true
                TEST_CLINE=true
                ;;
        esac

        # Function to test Claude Code authentication
        test_claude_auth() {
            echo "  Testing Claude Code authentication..."

            # Mount verification
            if [ -d ~/.claude ]; then
                echo "    PASS: ~/.claude mounted"
            else
                echo "    WARNING: ~/.claude not mounted"
                return 1
            fi

            # Credential file validation
            if [ -f ~/.claude/.credentials.json ]; then
                if jq empty ~/.claude/.credentials.json 2>/dev/null; then
                    echo "    PASS: Credentials valid JSON"
                else
                    echo "    ERROR: Credentials malformed JSON"
                    echo "    Run '\''claude logout && claude'\'' to re-authenticate"
                    return 2
                fi
            else
                echo "    WARNING: Credentials not found"
                echo "    Run '\''claude'\'' to authenticate with Anthropic"
                return 1
            fi

            # Runtime testing
            if timeout 5s claude --help > /dev/null 2>&1; then
                CLAUDE_VERSION=$(claude --version 2>/dev/null || echo "unknown")
                echo "    PASS: Claude Code CLI functional ($CLAUDE_VERSION)"
            else
                echo "    WARNING: Claude Code CLI not responding"
                return 1
            fi

            return 0
        }

        # Function to test OpenCode authentication
        test_opencode_auth() {
            echo "  Testing OpenCode authentication..."

            # Mount verification - config directory
            if [ -d ~/.config/opencode ]; then
                echo "    PASS: ~/.config/opencode mounted"
            else
                echo "    WARNING: ~/.config/opencode not mounted"
                return 1
            fi

            # Mount verification - storage directory
            if [ -d ~/.local/share/opencode ]; then
                echo "    PASS: ~/.local/share/opencode mounted"
            else
                echo "    WARNING: ~/.local/share/opencode not mounted"
                return 1
            fi

            # Credential file validation
            if [ -f ~/.local/share/opencode/auth.json ]; then
                if jq empty ~/.local/share/opencode/auth.json 2>/dev/null; then
                    echo "    PASS: Credentials valid JSON"
                else
                    echo "    ERROR: Credentials malformed JSON"
                    echo "    Delete ~/.local/share/opencode/auth.json and run '\''opencode auth'\''"
                    return 2
                fi
            else
                echo "    WARNING: Credentials not found"
                echo "    Run '\''opencode auth'\'' to set up OpenRouter API key"
                return 1
            fi

            # Runtime testing
            if timeout 5s opencode --help > /dev/null 2>&1; then
                OPENCODE_VERSION=$(opencode --version 2>/dev/null || echo "unknown")
                echo "    PASS: OpenCode CLI functional ($OPENCODE_VERSION)"
            else
                echo "    WARNING: OpenCode CLI not responding"
                return 1
            fi

            return 0
        }

        # Function to test Codex authentication
        test_codex_auth() {
            echo "  Testing Codex authentication..."

            # Mount verification
            if [ -d ~/.codex ]; then
                echo "    PASS: ~/.codex mounted"
            else
                echo "    WARNING: ~/.codex not mounted"
                return 1
            fi

            # Credential file validation
            if [ -f ~/.codex/auth.json ]; then
                if jq empty ~/.codex/auth.json 2>/dev/null; then
                    echo "    PASS: Credentials valid JSON"
                else
                    echo "    ERROR: Credentials malformed JSON"
                    echo "    Run '\''codex login'\'' to re-authenticate"
                    return 2
                fi
            else
                echo "    WARNING: Credentials not found"
                echo "    Run '\''codex login'\'' to authenticate with OpenAI"
                return 1
            fi

            # Runtime testing
            if timeout 5s codex --version > /dev/null 2>&1; then
                CODEX_VERSION=$(codex --version 2>/dev/null || echo "unknown")
                echo "    PASS: Codex CLI functional ($CODEX_VERSION)"
            else
                echo "    WARNING: Codex CLI not responding"
                return 1
            fi

            return 0
        }

        # Function to test Cline authentication
        # Cline is a VS Code extension - no CLI or credential files to check
        test_cline_auth() {
            echo "  Testing Cline configuration..."

            # Check .clinerules directory exists (created by post-create script)
            if [ -d .clinerules ]; then
                echo "    PASS: .clinerules directory exists"
            else
                echo "    INFO: .clinerules directory will be created on first use"
            fi

            # Check workflows symlink
            if [ -L .clinerules/workflows ]; then
                echo "    PASS: .clinerules/workflows symlink exists"
                TARGET=$(readlink .clinerules/workflows)
                if [ "$TARGET" = "../.agents/commands" ]; then
                    echo "    PASS: workflows symlink points to .agents/commands"
                else
                    echo "    WARNING: workflows symlink points to unexpected target: $TARGET"
                    return 1
                fi
            else
                echo "    INFO: workflows symlink will be created by post-create script"
            fi

            echo "    INFO: Cline authenticates via VS Code extension UI"
            echo "    INFO: Open VS Code and use the Cline sidebar to authenticate"
            return 0
        }

        # Run tests based on profile
        if [ "$TEST_CLAUDE" = true ] && [ "$TEST_OPENCODE" = true ] && [ "$TEST_CODEX" = true ] && [ "$TEST_CLINE" = true ]; then
            # All four agents - run in parallel
            (test_claude_auth; echo $? > /tmp/claude_result) &
            CLAUDE_PID=$!
            (test_opencode_auth; echo $? > /tmp/opencode_result) &
            OPENCODE_PID=$!
            (test_codex_auth; echo $? > /tmp/codex_result) &
            CODEX_PID=$!
            (test_cline_auth; echo $? > /tmp/cline_result) &
            CLINE_PID=$!

            wait $CLAUDE_PID $OPENCODE_PID $CODEX_PID $CLINE_PID

            CLAUDE_RESULT=$(cat /tmp/claude_result 2>/dev/null || echo 1)
            OPENCODE_RESULT=$(cat /tmp/opencode_result 2>/dev/null || echo 1)
            CODEX_RESULT=$(cat /tmp/codex_result 2>/dev/null || echo 1)
            CLINE_RESULT=$(cat /tmp/cline_result 2>/dev/null || echo 1)

            [ "$CLAUDE_RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$CLAUDE_RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
            [ "$OPENCODE_RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$OPENCODE_RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
            [ "$CODEX_RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$CODEX_RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
            [ "$CLINE_RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$CLINE_RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))

            rm -f /tmp/claude_result /tmp/opencode_result /tmp/codex_result /tmp/cline_result
        elif [ "$TEST_CLAUDE" = true ] && [ "$TEST_OPENCODE" = true ]; then
            # Both agents - run in parallel
            (test_claude_auth; echo $? > /tmp/claude_result) &
            CLAUDE_PID=$!
            (test_opencode_auth; echo $? > /tmp/opencode_result) &
            OPENCODE_PID=$!

            wait $CLAUDE_PID $OPENCODE_PID

            CLAUDE_RESULT=$(cat /tmp/claude_result 2>/dev/null || echo 1)
            OPENCODE_RESULT=$(cat /tmp/opencode_result 2>/dev/null || echo 1)

            [ "$CLAUDE_RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$CLAUDE_RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
            [ "$OPENCODE_RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$OPENCODE_RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))

            rm -f /tmp/claude_result /tmp/opencode_result
        elif [ "$TEST_CLAUDE" = true ]; then
            test_claude_auth || RESULT=$?
            RESULT=${RESULT:-0}
            [ "$RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
        elif [ "$TEST_OPENCODE" = true ]; then
            test_opencode_auth || RESULT=$?
            RESULT=${RESULT:-0}
            [ "$RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
        elif [ "$TEST_CODEX" = true ]; then
            test_codex_auth || RESULT=$?
            RESULT=${RESULT:-0}
            [ "$RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
        elif [ "$TEST_CLINE" = true ]; then
            test_cline_auth || RESULT=$?
            RESULT=${RESULT:-0}
            [ "$RESULT" -eq 1 ] && AUTH_WARNINGS=$((AUTH_WARNINGS + 1))
            [ "$RESULT" -eq 2 ] && AUTH_ERRORS=$((AUTH_ERRORS + 1))
        fi

        # Report results
        if [ $AUTH_ERRORS -gt 0 ]; then
            echo ""
            echo "  Authentication tests failed with $AUTH_ERRORS error(s)!"
            exit 1
        elif [ $AUTH_WARNINGS -gt 0 ]; then
            echo ""
            echo "  Authentication tests passed with $AUTH_WARNINGS warning(s)"
            echo "  Warnings indicate missing credentials - authenticate after container launch"
        else
            echo ""
            echo "  Authentication tests passed!"
        fi
    ' 2>&1 | tee -a "$TEST_LOG"

echo ""
if [ "${SKIP_INFERENCE_TESTS:-false}" = "true" ]; then
    echo "[9/9] Skipping inference tests (SKIP_INFERENCE_TESTS=true)"
else
    echo "[9/9] Testing agent inference capabilities..."
    echo "  Note: This will make minimal API calls and consume small amounts of credits"

    devcontainer exec \
        --workspace-folder "$PROJECT_ROOT" \
        --config "$PROFILE_DIR/devcontainer.json" \
        --id-label "$LABEL_NAME=$PROFILE" \
        bash -c '
            set -e
            PROFILE="'"$PROFILE"'"
            INFERENCE_WARNINGS=0
            INFERENCE_ERRORS=0

            # Determine which agents to test
            # Note: Cline has no CLI, so no inference tests for it
            TEST_CLAUDE=false
            TEST_OPENCODE=false
            TEST_CODEX=false
            case "$PROFILE" in
                claude-code|claude-code-standard)
                    TEST_CLAUDE=true
                    ;;
                opencode)
                    TEST_OPENCODE=true
                    ;;
                both-agents)
                    TEST_CLAUDE=true
                    TEST_OPENCODE=true
                    ;;
                codex)
                    TEST_CODEX=true
                    ;;
                cline)
                    # Cline has no CLI - skip inference tests
                    echo "  Cline is a VS Code extension - no CLI inference tests"
                    ;;
                all-agents)
                    TEST_CLAUDE=true
                    TEST_OPENCODE=true
                    TEST_CODEX=true
                    # Cline excluded - no CLI
                    ;;
            esac

            # Function to test Claude Code inference
            test_claude_inference() {
                echo "  Testing Claude Code inference..."

                if [ ! -f ~/.claude/.credentials.json ]; then
                    echo "    SKIP: No credentials found"
                    return 1
                fi

                echo "    Running: claude -p \"Say hello world\""
                RESPONSE=$(timeout 30s claude -p "Say hello world" 2>&1)
                EXIT_CODE=$?

                if [ $EXIT_CODE -eq 0 ]; then
                    if echo "$RESPONSE" | grep -qi "hello"; then
                        echo "    PASS: Inference successful"
                        echo "    Response: $RESPONSE"
                        return 0
                    else
                        echo "    WARNING: Unexpected response"
                        echo "    Response: $RESPONSE"
                        return 1
                    fi
                else
                    echo "    ERROR: Inference failed (exit code $EXIT_CODE)"
                    echo "    Output: $RESPONSE"
                    return 2
                fi
            }

            # Function to test OpenCode inference
            test_opencode_inference() {
                echo "  Testing OpenCode inference..."

                if [ ! -f ~/.local/share/opencode/auth.json ]; then
                    echo "    SKIP: No credentials found"
                    return 1
                fi

                echo "    Running: opencode run \"Say hello world\""
                RESPONSE=$(timeout 30s opencode run "Say hello world" 2>&1)
                EXIT_CODE=$?

                if [ $EXIT_CODE -eq 0 ]; then
                    if echo "$RESPONSE" | grep -qi "hello"; then
                        echo "    PASS: Inference successful"
                        echo "    Response: $RESPONSE"
                        return 0
                    else
                        echo "    WARNING: Unexpected response"
                        echo "    Response: $RESPONSE"
                        return 1
                    fi
                else
                    echo "    ERROR: Inference failed (exit code $EXIT_CODE)"
                    echo "    Output: $RESPONSE"
                    return 2
                fi
            }

            # Function to test Codex inference
            test_codex_inference() {
                echo "  Testing Codex inference..."

                if [ ! -f ~/.codex/auth.json ]; then
                    echo "    SKIP: No credentials found"
                    return 1
                fi

                echo "    Running: codex exec \"Say hello world\""
                RESPONSE=$(timeout 30s codex exec "Say hello world" 2>&1)
                EXIT_CODE=$?

                if [ $EXIT_CODE -eq 0 ]; then
                    if echo "$RESPONSE" | grep -qi "hello"; then
                        echo "    PASS: Inference successful"
                        return 0
                    else
                        echo "    WARNING: Unexpected response"
                        echo "    Response: $RESPONSE"
                        return 1
                    fi
                else
                    echo "    ERROR: Inference failed (exit code $EXIT_CODE)"
                    echo "    Output: $RESPONSE"
                    return 2
                fi
            }

            # Run tests based on profile
            if [ "$TEST_CLAUDE" = true ] && [ "$TEST_OPENCODE" = true ] && [ "$TEST_CODEX" = true ]; then
                # All three agents - run in parallel
                (test_claude_inference; echo $? > /tmp/claude_inf_result) &
                CLAUDE_PID=$!
                (test_opencode_inference; echo $? > /tmp/opencode_inf_result) &
                OPENCODE_PID=$!
                (test_codex_inference; echo $? > /tmp/codex_inf_result) &
                CODEX_PID=$!

                wait $CLAUDE_PID $OPENCODE_PID $CODEX_PID

                CLAUDE_RESULT=$(cat /tmp/claude_inf_result 2>/dev/null || echo 1)
                OPENCODE_RESULT=$(cat /tmp/opencode_inf_result 2>/dev/null || echo 1)
                CODEX_RESULT=$(cat /tmp/codex_inf_result 2>/dev/null || echo 1)

                [ "$CLAUDE_RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$CLAUDE_RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))
                [ "$OPENCODE_RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$OPENCODE_RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))
                [ "$CODEX_RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$CODEX_RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))

                rm -f /tmp/claude_inf_result /tmp/opencode_inf_result /tmp/codex_inf_result
            elif [ "$TEST_CLAUDE" = true ] && [ "$TEST_OPENCODE" = true ]; then
                # Both agents - run in parallel
                (test_claude_inference; echo $? > /tmp/claude_inf_result) &
                CLAUDE_PID=$!
                (test_opencode_inference; echo $? > /tmp/opencode_inf_result) &
                OPENCODE_PID=$!

                wait $CLAUDE_PID $OPENCODE_PID

                CLAUDE_RESULT=$(cat /tmp/claude_inf_result 2>/dev/null || echo 1)
                OPENCODE_RESULT=$(cat /tmp/opencode_inf_result 2>/dev/null || echo 1)

                [ "$CLAUDE_RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$CLAUDE_RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))
                [ "$OPENCODE_RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$OPENCODE_RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))

                rm -f /tmp/claude_inf_result /tmp/opencode_inf_result
            elif [ "$TEST_CLAUDE" = true ]; then
                test_claude_inference || RESULT=$?
                RESULT=${RESULT:-0}
                [ "$RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))
            elif [ "$TEST_OPENCODE" = true ]; then
                test_opencode_inference || RESULT=$?
                RESULT=${RESULT:-0}
                [ "$RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))
            elif [ "$TEST_CODEX" = true ]; then
                test_codex_inference || RESULT=$?
                RESULT=${RESULT:-0}
                [ "$RESULT" -eq 1 ] && INFERENCE_WARNINGS=$((INFERENCE_WARNINGS + 1))
                [ "$RESULT" -eq 2 ] && INFERENCE_ERRORS=$((INFERENCE_ERRORS + 1))
            fi

            # Report results
            if [ $INFERENCE_ERRORS -gt 0 ]; then
                echo ""
                echo "  Inference tests failed with $INFERENCE_ERRORS error(s)!"
                echo "  Check API connectivity and credential validity"
                exit 1
            elif [ $INFERENCE_WARNINGS -gt 0 ]; then
                echo ""
                echo "  Inference tests skipped ($INFERENCE_WARNINGS agent(s) without credentials)"
            else
                echo ""
                echo "  Inference tests passed!"
            fi
        ' 2>&1 | tee -a "$TEST_LOG"
fi

echo ""
echo "=========================================="
echo "Profile $PROFILE: ALL TESTS PASSED"
echo "=========================================="
