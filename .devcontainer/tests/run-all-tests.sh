#!/bin/bash
# Test orchestrator for all devcontainer profiles
# Runs tests for all three profiles and reports results

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROFILES=("claude-code" "claude-code-standard" "opencode" "both-agents")

declare -A RESULTS

echo "============================================"
echo "Devcontainer Profile Tests"
echo "============================================"
echo ""
echo "Testing profiles: ${PROFILES[*]}"
echo ""

FAILED=0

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
