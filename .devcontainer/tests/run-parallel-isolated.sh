#!/bin/bash
# Parallel devcontainer tests with worktree isolation
# Each profile runs in its own git worktree to prevent file conflicts

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
WORKTREE_BASE="$PROJECT_ROOT/.worktrees"

source "$SCRIPT_DIR/common.sh"
check_prerequisites

# Use profiles from library (single source of truth)
PROFILES=("${DEVCONTAINER_PROFILES[@]}")
declare -A RESULTS
declare -A PIDS
declare -A WORKTREES

echo "============================================"
echo "Parallel Devcontainer Tests (Isolated)"
echo "============================================"
echo ""
echo "Testing profiles: ${PROFILES[*]}"
echo "Using worktree isolation for parallel execution"
echo ""

# Ensure worktree base exists
mkdir -p "$WORKTREE_BASE"

# Get current branch
CURRENT_BRANCH=$(git -C "$PROJECT_ROOT" rev-parse --abbrev-ref HEAD)

# Setup worktrees for each profile
log_info "Setting up isolated worktrees..."
for profile in "${PROFILES[@]}"; do
    WORKTREE_PATH="$WORKTREE_BASE/test-$profile"
    WORKTREES[$profile]="$WORKTREE_PATH"

    # Remove existing worktree if present
    if [ -d "$WORKTREE_PATH" ]; then
        echo "  Removing existing worktree: test-$profile"
        git -C "$PROJECT_ROOT" worktree remove --force "$WORKTREE_PATH" 2>/dev/null || rm -rf "$WORKTREE_PATH"
    fi

    # Create new worktree (detached HEAD to avoid branch conflicts)
    echo "  Creating worktree: test-$profile"
    git -C "$PROJECT_ROOT" worktree add --detach "$WORKTREE_PATH" HEAD 2>/dev/null
done
echo ""

cleanup() {
    echo ""
    log_info "Cleaning up worktrees..."
    for profile in "${PROFILES[@]}"; do
        WORKTREE_PATH="${WORKTREES[$profile]:-}"
        if [ -n "$WORKTREE_PATH" ] && [ -d "$WORKTREE_PATH" ]; then
            # Stop any containers for this profile
            docker ps -aq --filter "label=devcontainer-test-profile=$profile" | xargs -r docker rm -f 2>/dev/null || true
            # Remove worktree
            git -C "$PROJECT_ROOT" worktree remove --force "$WORKTREE_PATH" 2>/dev/null || rm -rf "$WORKTREE_PATH"
        fi
    done
    # Prune stale worktrees
    git -C "$PROJECT_ROOT" worktree prune 2>/dev/null || true
}
trap cleanup EXIT

FAILED=0

log_info "Starting all tests in parallel..."
echo ""

# Launch tests in parallel, each in its own worktree
for profile in "${PROFILES[@]}"; do
    WORKTREE_PATH="${WORKTREES[$profile]}"
    log_info "Launching test: $profile (worktree: test-$profile)"

    # Run test-profile.sh with the worktree as PROJECT_ROOT
    # PARALLEL_MODE enables docker exec for service checks to avoid port conflicts
    (
        export PROJECT_ROOT="$WORKTREE_PATH"
        export PARALLEL_MODE=true
        cd "$WORKTREE_PATH"
        bash "$SCRIPT_DIR/test-profile.sh" "$profile"
    ) &
    PIDS[$profile]=$!
done

echo ""
echo "Waiting for tests to complete..."
echo ""

# Wait for all background jobs and collect results
for profile in "${PROFILES[@]}"; do
    if wait "${PIDS[$profile]}"; then
        RESULTS[$profile]="PASS"
        log_success "Result: $profile - PASS"
    else
        RESULTS[$profile]="FAIL"
        FAILED=$((FAILED + 1))
        log_error "Result: $profile - FAIL"
    fi
done

echo ""
echo "============================================"
echo "Test Summary"
echo "============================================"

for profile in "${PROFILES[@]}"; do
    status="${RESULTS[$profile]}"
    if [ "$status" = "PASS" ]; then
        log_success "$profile: PASS"
    else
        log_error "$profile: FAIL"
    fi
done

echo ""
if [ $FAILED -eq 0 ]; then
    log_success "All tests passed!"
    exit 0
else
    log_error "$FAILED profile(s) failed."
    exit 1
fi
