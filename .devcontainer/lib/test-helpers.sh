#!/bin/bash
# Test helper functions for devcontainer test scripts
# Provides authentication and inference testing with parallel execution support

# shellcheck source=common.sh
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

# shellcheck source=profiles.sh
source "$(dirname "${BASH_SOURCE[0]}")/profiles.sh"

# Test result codes
# 0 = PASS, 1 = WARNING (missing creds), 2 = ERROR (malformed/failed)

# Test Claude Code authentication
# Returns: 0=pass, 1=warning, 2=error
test_claude_auth() {
    echo "  Testing Claude Code authentication..."

    # Mount verification
    if [[ -d ~/.claude ]]; then
        echo "    PASS: ~/.claude mounted"
    else
        echo "    WARNING: ~/.claude not mounted"
        return 1
    fi

    # Credential file validation
    if [[ -f ~/.claude/.credentials.json ]]; then
        if jq empty ~/.claude/.credentials.json 2>/dev/null; then
            echo "    PASS: Credentials valid JSON"
        else
            echo "    ERROR: Credentials malformed JSON"
            echo "    Run 'claude logout && claude' to re-authenticate"
            return 2
        fi
    elif [[ -f ~/.claude/auth.json ]]; then
        if jq empty ~/.claude/auth.json 2>/dev/null; then
            echo "    PASS: Auth file valid JSON"
        else
            echo "    ERROR: Auth file malformed JSON"
            return 2
        fi
    else
        echo "    WARNING: Credentials not found"
        echo "    Run 'claude' to authenticate with Anthropic"
        return 1
    fi

    # Runtime testing
    if timeout 5s claude --help >/dev/null 2>&1; then
        local version
        version=$(claude --version 2>/dev/null || echo "unknown")
        echo "    PASS: Claude Code CLI functional ($version)"
    else
        echo "    WARNING: Claude Code CLI not responding"
        return 1
    fi

    return 0
}

# Test OpenCode authentication
# Returns: 0=pass, 1=warning, 2=error
test_opencode_auth() {
    echo "  Testing OpenCode authentication..."

    # Mount verification - config directory
    if [[ -d ~/.config/opencode ]]; then
        echo "    PASS: ~/.config/opencode mounted"
    else
        echo "    WARNING: ~/.config/opencode not mounted"
        return 1
    fi

    # Mount verification - storage directory
    if [[ -d ~/.local/share/opencode ]]; then
        echo "    PASS: ~/.local/share/opencode mounted"
    else
        echo "    WARNING: ~/.local/share/opencode not mounted"
        return 1
    fi

    # Credential file validation
    if [[ -f ~/.local/share/opencode/auth.json ]]; then
        if jq empty ~/.local/share/opencode/auth.json 2>/dev/null; then
            echo "    PASS: Credentials valid JSON"
        else
            echo "    ERROR: Credentials malformed JSON"
            echo "    Delete ~/.local/share/opencode/auth.json and run 'opencode auth'"
            return 2
        fi
    else
        echo "    WARNING: Credentials not found"
        echo "    Run 'opencode auth' to set up OpenRouter API key"
        return 1
    fi

    # Runtime testing
    if timeout 5s opencode --help >/dev/null 2>&1; then
        local version
        version=$(opencode --version 2>/dev/null || echo "unknown")
        echo "    PASS: OpenCode CLI functional ($version)"
    else
        echo "    WARNING: OpenCode CLI not responding"
        return 1
    fi

    return 0
}

# Test Codex authentication
# Returns: 0=pass, 1=warning, 2=error
test_codex_auth() {
    echo "  Testing Codex authentication..."

    # Mount verification
    if [[ -d ~/.codex ]]; then
        echo "    PASS: ~/.codex mounted"
    else
        echo "    WARNING: ~/.codex not mounted"
        return 1
    fi

    # Credential file validation
    if [[ -f ~/.codex/auth.json ]]; then
        if jq empty ~/.codex/auth.json 2>/dev/null; then
            echo "    PASS: Credentials valid JSON"
        else
            echo "    ERROR: Credentials malformed JSON"
            echo "    Run 'codex login' to re-authenticate"
            return 2
        fi
    else
        echo "    WARNING: Credentials not found"
        echo "    Run 'codex login' to authenticate with OpenAI"
        return 1
    fi

    # Runtime testing
    if timeout 5s codex --version >/dev/null 2>&1; then
        local version
        version=$(codex --version 2>/dev/null || echo "unknown")
        echo "    PASS: Codex CLI functional ($version)"
    else
        echo "    WARNING: Codex CLI not responding"
        return 1
    fi

    return 0
}

# Test Claude Code inference
# Returns: 0=pass, 1=warning/skip, 2=error
test_claude_inference() {
    echo "  Testing Claude Code inference..."

    if [[ ! -f ~/.claude/.credentials.json ]] && [[ ! -f ~/.claude/auth.json ]]; then
        echo "    SKIP: No credentials found"
        return 1
    fi

    echo "    Running: claude -p \"Say hello world\""
    local response exit_code
    response=$(timeout 30s claude -p "Say hello world" 2>&1)
    exit_code=$?

    if [[ $exit_code -eq 0 ]]; then
        if echo "$response" | grep -qi "hello"; then
            echo "    PASS: Inference successful"
            echo "    Response: $response"
            return 0
        else
            echo "    WARNING: Unexpected response"
            echo "    Response: $response"
            return 1
        fi
    else
        echo "    ERROR: Inference failed (exit code $exit_code)"
        echo "    Output: $response"
        return 2
    fi
}

# Test OpenCode inference
# Returns: 0=pass, 1=warning/skip, 2=error
test_opencode_inference() {
    echo "  Testing OpenCode inference..."

    if [[ ! -f ~/.local/share/opencode/auth.json ]]; then
        echo "    SKIP: No credentials found"
        return 1
    fi

    echo "    Running: opencode run \"Say hello world\""
    local response exit_code
    response=$(timeout 30s opencode run "Say hello world" 2>&1)
    exit_code=$?

    if [[ $exit_code -eq 0 ]]; then
        if echo "$response" | grep -qi "hello"; then
            echo "    PASS: Inference successful"
            echo "    Response: $response"
            return 0
        else
            echo "    WARNING: Unexpected response"
            echo "    Response: $response"
            return 1
        fi
    else
        echo "    ERROR: Inference failed (exit code $exit_code)"
        echo "    Output: $response"
        return 2
    fi
}

# Test Codex inference
# Returns: 0=pass, 1=warning/skip, 2=error
test_codex_inference() {
    echo "  Testing Codex inference..."

    if [[ ! -f ~/.codex/auth.json ]]; then
        echo "    SKIP: No credentials found"
        return 1
    fi

    echo "    Running: codex exec \"Say hello world\""
    local response exit_code
    response=$(timeout 30s codex exec "Say hello world" 2>&1)
    exit_code=$?

    if [[ $exit_code -eq 0 ]]; then
        if echo "$response" | grep -qi "hello"; then
            echo "    PASS: Inference successful"
            return 0
        else
            echo "    WARNING: Unexpected response"
            echo "    Response: $response"
            return 1
        fi
    else
        echo "    ERROR: Inference failed (exit code $exit_code)"
        echo "    Output: $response"
        return 2
    fi
}

# Get auth test function for an agent
get_auth_test_func() {
    local agent="$1"
    case "$agent" in
        claude) echo "test_claude_auth" ;;
        opencode) echo "test_opencode_auth" ;;
        codex) echo "test_codex_auth" ;;
    esac
}

# Get inference test function for an agent
get_inference_test_func() {
    local agent="$1"
    case "$agent" in
        claude) echo "test_claude_inference" ;;
        opencode) echo "test_opencode_inference" ;;
        codex) echo "test_codex_inference" ;;
    esac
}

# Run auth tests for a profile (parallel when multiple agents)
# Returns: 0=all pass, 1=warnings, 2=errors
run_auth_tests_for_profile() {
    local profile="$1"
    local agents
    agents="$(get_agents_for_profile "$profile")"
    local agent_count
    agent_count=$(echo "$agents" | wc -w)

    local warnings=0
    local errors=0

    if [[ $agent_count -gt 1 ]]; then
        # Run in parallel
        declare -A pids
        local tmp_dir
        tmp_dir=$(mktemp -d)

        for agent in $agents; do
            local test_func
            test_func=$(get_auth_test_func "$agent")
            if [[ -n "$test_func" ]]; then
                (
                    $test_func
                    echo $? >"$tmp_dir/${agent}_result"
                ) &
                pids[$agent]=$!
            fi
        done

        # Wait for all
        for agent in "${!pids[@]}"; do
            wait "${pids[$agent]}" || true
        done

        # Collect results
        for agent in $agents; do
            local result
            result=$(cat "$tmp_dir/${agent}_result" 2>/dev/null || echo 1)
            [[ "$result" -eq 1 ]] && warnings=$((warnings + 1))
            [[ "$result" -eq 2 ]] && errors=$((errors + 1))
        done

        rm -rf "$tmp_dir"
    else
        # Run sequentially
        for agent in $agents; do
            local test_func result
            test_func=$(get_auth_test_func "$agent")
            if [[ -n "$test_func" ]]; then
                $test_func || result=$?
                result=${result:-0}
                [[ "$result" -eq 1 ]] && warnings=$((warnings + 1))
                [[ "$result" -eq 2 ]] && errors=$((errors + 1))
            fi
        done
    fi

    # Report
    if [[ $errors -gt 0 ]]; then
        echo ""
        echo "  Authentication tests failed with $errors error(s)!"
        return 2
    elif [[ $warnings -gt 0 ]]; then
        echo ""
        echo "  Authentication tests passed with $warnings warning(s)"
        echo "  Warnings indicate missing credentials - authenticate after container launch"
        return 1
    else
        echo ""
        echo "  Authentication tests passed!"
        return 0
    fi
}

# Run inference tests for a profile (parallel when multiple agents)
# Returns: 0=all pass, 1=warnings/skipped, 2=errors
run_inference_tests_for_profile() {
    local profile="$1"
    local agents
    agents="$(get_agents_for_profile "$profile")"
    local agent_count
    agent_count=$(echo "$agents" | wc -w)

    local warnings=0
    local errors=0

    if [[ $agent_count -gt 1 ]]; then
        # Run in parallel
        declare -A pids
        local tmp_dir
        tmp_dir=$(mktemp -d)

        for agent in $agents; do
            local test_func
            test_func=$(get_inference_test_func "$agent")
            if [[ -n "$test_func" ]]; then
                (
                    $test_func
                    echo $? >"$tmp_dir/${agent}_result"
                ) &
                pids[$agent]=$!
            fi
        done

        # Wait for all
        for agent in "${!pids[@]}"; do
            wait "${pids[$agent]}" || true
        done

        # Collect results
        for agent in $agents; do
            local result
            result=$(cat "$tmp_dir/${agent}_result" 2>/dev/null || echo 1)
            [[ "$result" -eq 1 ]] && warnings=$((warnings + 1))
            [[ "$result" -eq 2 ]] && errors=$((errors + 1))
        done

        rm -rf "$tmp_dir"
    else
        # Run sequentially
        for agent in $agents; do
            local test_func result
            test_func=$(get_inference_test_func "$agent")
            if [[ -n "$test_func" ]]; then
                $test_func || result=$?
                result=${result:-0}
                [[ "$result" -eq 1 ]] && warnings=$((warnings + 1))
                [[ "$result" -eq 2 ]] && errors=$((errors + 1))
            fi
        done
    fi

    # Report
    if [[ $errors -gt 0 ]]; then
        echo ""
        echo "  Inference tests failed with $errors error(s)!"
        echo "  Check API connectivity and credential validity"
        return 2
    elif [[ $warnings -gt 0 ]]; then
        echo ""
        echo "  Inference tests skipped ($warnings agent(s) without credentials)"
        return 1
    else
        echo ""
        echo "  Inference tests passed!"
        return 0
    fi
}
