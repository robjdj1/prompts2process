#!/bin/bash
# Test orchestrator for all devcontainer profiles
# Runs tests for all profiles and reports results

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/common.sh"
check_prerequisites

# Use profiles from library (single source of truth)
PROFILES=("${DEVCONTAINER_PROFILES[@]}")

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
        log_info "Launching test: $profile"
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
            log_success "Result: $profile - PASS"
        else
            RESULTS[$profile]="FAIL"
            FAILED=$((FAILED + 1))
            log_error "Result: $profile - FAIL"
        fi
    done
else
    # Sequential execution
    for profile in "${PROFILES[@]}"; do
        echo ""
        echo "--------------------------------------------"
        log_info "Starting test: $profile"
        echo "--------------------------------------------"

        if bash "$SCRIPT_DIR/test-profile.sh" "$profile"; then
            RESULTS[$profile]="PASS"
            echo ""
            log_success "Result: $profile - PASS"
        else
            RESULTS[$profile]="FAIL"
            FAILED=$((FAILED + 1))
            echo ""
            log_error "Result: $profile - FAIL"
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
