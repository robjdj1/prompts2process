#!/bin/bash
# Establish baseline by running tests locally (outside devcontainer)
# This helps determine if E2E failures are container-specific or pre-existing

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
LOG_DIR="$PROJECT_ROOT/.local/devcontainer-test-logs"
mkdir -p "$LOG_DIR"
TEST_LOG="$LOG_DIR/local-baseline-$(date +%Y%m%d-%H%M%S).log"

echo "=========================================="
echo "Running Local Baseline Tests"
echo "=========================================="
echo ""

cd "$PROJECT_ROOT/sandbox/raccoon-rocket-lab"

echo "[1/3] Installing sandbox dependencies..." | tee -a "$TEST_LOG"
bun install --frozen-lockfile 2>&1 | tee -a "$TEST_LOG"

echo "" | tee -a "$TEST_LOG"
echo "[2/3] Running infrastructure tests..." | tee -a "$TEST_LOG"
bun test tests/infrastructure/ apps/client/tests/infrastructure/ 2>&1 | tee -a "$TEST_LOG"

echo "" | tee -a "$TEST_LOG"
echo "[3/3] Running E2E tests..." | tee -a "$TEST_LOG"
cd apps/client

# Ensure Playwright browsers are installed
if ! bun playwright --version > /dev/null 2>&1; then
    echo "  Installing Playwright browsers..." | tee -a "$TEST_LOG"
    bun playwright install --with-deps chromium 2>&1 | tee -a "$TEST_LOG"
fi

bun run test:e2e 2>&1 | tee -a "$TEST_LOG"

echo "" | tee -a "$TEST_LOG"
echo "=========================================="
echo "Local Baseline: ALL TESTS PASSED"
echo "=========================================="
echo "Test Log: $TEST_LOG"
