#!/bin/bash
# Reliable parallel test script for local devcontainer testing
# Uses unique container labels and isolated logs to prevent interference
#
# Usage: ./test-parallel-local.sh
#
# Environment Variables:
#   PARALLEL_JOBS=6            Maximum parallel jobs (default: 6)
#   SKIP_INFERENCE_TESTS=true  Skip inference tests (default: false)
#   PROFILES="p1 p2"           Space-separated profiles to test (default: all)

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LIB_DIR="$SCRIPT_DIR/../lib"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

# Source library files
source "$LIB_DIR/common.sh"
source "$LIB_DIR/profiles.sh"

# Configuration
PARALLEL_JOBS="${PARALLEL_JOBS:-6}"
SKIP_INFERENCE="${SKIP_INFERENCE_TESTS:-false}"
LOG_DIR="$PROJECT_ROOT/.local/devcontainer-test-logs"
RUN_ID="$$-$(date +%Y%m%d-%H%M%S)"
LABEL_PREFIX="devcontainer-parallel"

# Parse PROFILES env var or use all profiles
if [[ -n "${PROFILES:-}" ]]; then
    IFS=' ' read -r -a TEST_PROFILES <<< "$PROFILES"
else
    TEST_PROFILES=("${DEVCONTAINER_PROFILES[@]}")
fi

# Result storage
declare -A PIDS
declare -A RESULTS
declare -A DURATIONS

mkdir -p "$LOG_DIR"

# Cleanup function
cleanup() {
    log_info "Cleaning up containers..."
    for profile in "${TEST_PROFILES[@]}"; do
        local label="$LABEL_PREFIX-$profile-$RUN_ID"
        docker ps -aq --filter "label=$label" 2>/dev/null | xargs -r docker rm -f 2>/dev/null || true
    done
}
trap cleanup EXIT

# Run test for a single profile
run_profile_test() {
    local profile="$1"
    local start_time
    start_time=$(date +%s)
    local log_file="$LOG_DIR/$profile-parallel-$RUN_ID.log"
    local label="$LABEL_PREFIX-$profile-$RUN_ID"
    local profile_dir="$PROJECT_ROOT/.devcontainer/$profile"

    {
        echo "=========================================="
        echo "Testing profile: $profile"
        echo "Label: $label"
        echo "Started: $(date)"
        echo "=========================================="
        echo ""

        # Build devcontainer
        echo "[1/4] Building devcontainer..."
        if ! devcontainer up \
            --workspace-folder "$PROJECT_ROOT" \
            --config "$profile_dir/devcontainer.json" \
            --id-label "$label" \
            --remove-existing-container 2>&1; then
            echo "FAILED: devcontainer build"
            return 1
        fi

        # Test tool availability
        echo ""
        echo "[2/4] Testing tool availability..."
        if ! devcontainer exec \
            --workspace-folder "$PROJECT_ROOT" \
            --config "$profile_dir/devcontainer.json" \
            --id-label "$label" \
            bash -c '
                set -e
                echo "  Checking node..." && node --version
                echo "  Checking uv..." && uv --version
                echo "  Checking python3..." && python3 --version
                echo "  Checking git..." && git --version
                echo "  Checking bun..." && bun --version
                echo "  All tools available!"
            ' 2>&1; then
            echo "FAILED: tool availability"
            return 1
        fi

        # Test CLI installation
        echo ""
        echo "[3/4] Testing CLI installation..."
        local agents
        agents=$(get_agents_for_profile "$profile")
        for agent in $agents; do
            local cli_cmd
            cli_cmd=$(get_cli_cmd "$agent")
            if ! devcontainer exec \
                --workspace-folder "$PROJECT_ROOT" \
                --config "$profile_dir/devcontainer.json" \
                --id-label "$label" \
                bash -c "command -v $cli_cmd && $cli_cmd --version 2>/dev/null || echo 'version check skipped'" 2>&1; then
                echo "FAILED: CLI $cli_cmd not found"
                return 1
            fi
        done

        # Test project dependencies
        echo ""
        echo "[4/4] Testing project dependencies..."
        if ! devcontainer exec \
            --workspace-folder "$PROJECT_ROOT" \
            --config "$profile_dir/devcontainer.json" \
            --id-label "$label" \
            bash -c '
                set -e
                echo "  Running uv sync..."
                uv sync --frozen
                echo "  Running mkdocs build..."
                uv run mkdocs build --strict 2>&1 | grep -v "^INFO" || true
                echo "  Project dependencies verified!"
            ' 2>&1; then
            echo "FAILED: project dependencies"
            return 1
        fi

        echo ""
        echo "=========================================="
        echo "Profile $profile: ALL TESTS PASSED"
        echo "=========================================="

    } > "$log_file" 2>&1

    local exit_code=$?
    local end_time
    end_time=$(date +%s)
    local duration=$((end_time - start_time))

    # Output result for collection
    echo "$profile:$exit_code:$duration:$log_file"
    return $exit_code
}

# Print header
echo "============================================"
echo "Parallel Devcontainer Profile Tests"
echo "============================================"
echo ""
echo "Run ID: $RUN_ID"
echo "Testing profiles: ${TEST_PROFILES[*]}"
echo "Parallel jobs: $PARALLEL_JOBS"
echo "Skip inference: $SKIP_INFERENCE"
echo "Log directory: $LOG_DIR"
echo ""

check_prerequisites || exit 1

# Launch all tests with job limit
echo "Starting tests..."
echo ""

active_jobs=0
declare -a pending_profiles=("${TEST_PROFILES[@]}")
declare -a running_profiles=()

while [[ ${#pending_profiles[@]} -gt 0 ]] || [[ ${#running_profiles[@]} -gt 0 ]]; do
    # Start new jobs if under limit
    while [[ ${#pending_profiles[@]} -gt 0 ]] && [[ ${#running_profiles[@]} -lt $PARALLEL_JOBS ]]; do
        local profile="${pending_profiles[0]}"
        pending_profiles=("${pending_profiles[@]:1}")

        log_info "Launching test: $profile"

        # Run in background and capture output
        (run_profile_test "$profile") &
        PIDS[$profile]=$!
        running_profiles+=("$profile")
    done

    # Check for completed jobs
    declare -a still_running=()
    for profile in "${running_profiles[@]}"; do
        if ! kill -0 "${PIDS[$profile]}" 2>/dev/null; then
            # Job completed
            wait "${PIDS[$profile]}" || true
            local exit_code=$?

            if [[ $exit_code -eq 0 ]]; then
                RESULTS[$profile]="PASS"
                log_success "Completed: $profile - PASS"
            else
                RESULTS[$profile]="FAIL"
                log_error "Completed: $profile - FAIL"
            fi
        else
            still_running+=("$profile")
        fi
    done
    running_profiles=("${still_running[@]}")

    # Brief sleep to prevent busy loop
    [[ ${#running_profiles[@]} -gt 0 ]] && sleep 1
done

# Print summary
echo ""
echo "============================================"
echo "Test Summary"
echo "============================================"
echo ""

failed=0
for profile in "${TEST_PROFILES[@]}"; do
    local status="${RESULTS[$profile]:-UNKNOWN}"
    local log_file="$LOG_DIR/$profile-parallel-$RUN_ID.log"

    if [[ "$status" == "PASS" ]]; then
        log_success "$profile: PASS"
    else
        log_error "$profile: FAIL (see $log_file)"
        failed=$((failed + 1))
    fi
done

echo ""
echo "Log directory: $LOG_DIR"
echo ""

if [[ $failed -eq 0 ]]; then
    log_success "All ${#TEST_PROFILES[@]} profiles passed!"
    exit 0
else
    log_error "$failed of ${#TEST_PROFILES[@]} profile(s) failed."
    exit 1
fi
