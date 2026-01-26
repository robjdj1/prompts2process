#!/bin/bash
# Test orchestrator for all devcontainer profiles
# Runs tests for all three profiles and reports results

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
check_prerequisites
PROFILES=("claude-code" "claude-code-standard" "opencode" "both-agents" "codex" "all-agents")

# Support parallel execution (set PARALLEL=1 to enable)
PARALLEL="${PARALLEL:-0}"

declare -A RESULTS
declare -A PIDS

echo "============================================"
echo "Devcontainer Profile Tests"
echo "============================================"
echo ""
echo "Testing profiles: ${PROFILES[*]}"
if [ "$PARALLEL" = "1" ]; then
    echo "Mode: PARALLEL"
else
    echo "Mode: SEQUENTIAL"
fi
echo ""

FAILED=0

if [ "$PARALLEL" = "1" ]; then
    # Parallel execution
    echo "Starting all tests in parallel..."
    echo ""

    for profile in "${PROFILES[@]}"; do
        echo "Launching test: $profile"
        bash "$SCRIPT_DIR/test-profile.sh" "$profile" &
        PIDS[$profile]=$!
    done

    echo ""
    echo "Waiting for tests to complete..."
    echo ""

    # Wait for all background jobs and collect results
    for profile in "${PROFILES[@]}"; do
        if wait "${PIDS[$profile]}"; then
            RESULTS[$profile]="PASS"
            echo "Result: $profile - PASS"
        else
            RESULTS[$profile]="FAIL"
            FAILED=$((FAILED + 1))
            echo "Result: $profile - FAIL"
        fi
    done
else
    # Sequential execution
    for profile in "${PROFILES[@]}"; do
        echo ""
        echo "--------------------------------------------"
        echo "Starting test: $profile"
        echo "--------------------------------------------"

        if bash "$SCRIPT_DIR/test-profile.sh" "$profile"; then
            RESULTS[$profile]="PASS"
            echo ""
            echo "Result: $profile - PASS"
        else
            RESULTS[$profile]="FAIL"
            FAILED=$((FAILED + 1))
            echo ""
            echo "Result: $profile - FAIL"
        fi
    done
fi

echo ""
echo "============================================"
echo "Test Summary"
echo "============================================"

for profile in "${PROFILES[@]}"; do
    status="${RESULTS[$profile]}"
    if [ "$status" = "PASS" ]; then
        echo "  $profile: PASS"
    else
        echo "  $profile: FAIL"
    fi
done

echo ""
if [ $FAILED -eq 0 ]; then
    echo "All tests passed!"
    exit 0
else
    echo "$FAILED profile(s) failed."
    exit 1
fi
