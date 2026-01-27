#!/bin/bash
# Unified credential checking for all agent types
# Provides functions to check and display credential status

# shellcheck source=common.sh
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

# shellcheck source=profiles.sh
source "$(dirname "${BASH_SOURCE[0]}")/profiles.sh"

# Claude Code credential paths
CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
CLAUDE_AUTH_FILE="$CLAUDE_DIR/auth.json"
CLAUDE_CREDENTIALS_FILE="$CLAUDE_DIR/.credentials.json"

# OpenCode credential paths
OPENCODE_CONFIG_DIR="${OPENCODE_CONFIG_DIR:-$HOME/.config/opencode}"
OPENCODE_DATA_DIR="${OPENCODE_DATA_DIR:-$HOME/.local/share/opencode}"
OPENCODE_AUTH_FILE="$OPENCODE_DATA_DIR/auth.json"

# Codex credential paths
CODEX_DIR="${CODEX_HOME:-$HOME/.codex}"
CODEX_AUTH_FILE="$CODEX_DIR/auth.json"
CODEX_CONFIG_FILE="$CODEX_DIR/config.toml"

# Phoenix observability
PHOENIX_ENDPOINT="${PHOENIX_ENDPOINT:-http://host.docker.internal:38060}"

# Ensure directory exists with secure permissions
ensure_dir() {
    local dir="$1"
    if [[ ! -d "$dir" ]]; then
        mkdir -p "$dir"
        chmod 700 "$dir"
    fi
}

# Ensure Claude directory exists
ensure_claude_dir() {
    ensure_dir "$CLAUDE_DIR"
}

# Ensure OpenCode directories exist
ensure_opencode_dirs() {
    ensure_dir "$OPENCODE_CONFIG_DIR"
    ensure_dir "$OPENCODE_DATA_DIR"
}

# Ensure Codex directory exists
ensure_codex_dir() {
    ensure_dir "$CODEX_DIR"
}

# Check if Claude credentials exist and print status/instructions
check_claude_credentials() {
    if [[ -f "$CLAUDE_AUTH_FILE" ]] || [[ -f "$CLAUDE_CREDENTIALS_FILE" ]]; then
        log_success "Claude credentials found"
        return 0
    else
        echo ""
        echo "========================================"
        echo "  Claude Code Credential Setup Required"
        echo "========================================"
        echo ""
        echo "Your credentials directory is isolated from the host to prevent"
        echo "conflicts when running Claude Code on both host and container."
        echo ""
        echo "To authenticate:"
        echo "  1. Run: claude"
        echo "  2. Select OAuth when prompted"
        echo "  3. Open the URL in your browser and complete authentication"
        echo "  4. Paste the code back into the terminal"
        echo ""
        echo "Credentials will persist across container rebuilds."
        echo ""
        echo "Optional: To copy existing credentials from host:"
        echo "  cp -r ~/.claude/* ~/.claude-devcontainer/"
        echo ""
        return 1
    fi
}

# Check if OpenCode credentials exist and print status/instructions
check_opencode_credentials() {
    local has_config=false
    local has_auth=false

    if [[ -d "$OPENCODE_CONFIG_DIR" ]]; then
        has_config=true
    fi

    if [[ -f "$OPENCODE_AUTH_FILE" ]]; then
        has_auth=true
    fi

    if [[ "$has_config" == "true" ]] || [[ "$has_auth" == "true" ]]; then
        if [[ "$has_config" == "true" ]]; then
            log_success "OpenCode config directory mounted"
        fi
        if [[ "$has_auth" == "true" ]]; then
            log_success "OpenCode credentials found"
        fi
        return 0
    else
        echo ""
        echo "========================================"
        echo "  OpenCode Configuration Required"
        echo "========================================"
        echo ""
        echo "OpenCode uses OpenRouter for API access."
        echo ""
        echo "To configure:"
        echo "  1. Run: opencode"
        echo "  2. Follow the setup prompts"
        echo "  3. Enter your OpenRouter API key when prompted"
        echo ""
        echo "Get an API key at: https://openrouter.ai/keys"
        echo ""
        return 1
    fi
}

# Check if Codex credentials exist and print status/instructions
check_codex_credentials() {
    if [[ -f "$CODEX_AUTH_FILE" ]]; then
        log_success "Codex credentials found"
        if [[ -f "$CODEX_CONFIG_FILE" ]]; then
            log_success "Codex configuration found"
        fi
        return 0
    else
        echo ""
        echo "========================================"
        echo "  OpenAI Codex Credential Setup Required"
        echo "========================================"
        echo ""
        echo "Your credentials directory is isolated from the host to prevent"
        echo "conflicts when running Codex on both host and container."
        echo ""
        echo "To authenticate (choose one method):"
        echo ""
        echo "Method 1: ChatGPT Browser OAuth (Recommended)"
        echo "  1. Run: codex login"
        echo "  2. Open the URL in your browser"
        echo "  3. Complete authentication via ChatGPT"
        echo "  4. Return to terminal when complete"
        echo ""
        echo "Method 2: API Key Authentication"
        echo "  1. Set environment variable: export OPENAI_API_KEY='your-key-here'"
        echo "  2. Run: codex --version"
        echo "  3. Credentials will be saved automatically"
        echo ""
        echo "Method 3: Device Code Flow (Headless)"
        echo "  1. Run: codex login --device-auth"
        echo "  2. Follow the device code instructions"
        echo "  3. Complete authentication on another device"
        echo ""
        echo "Credentials will persist across container rebuilds."
        echo ""
        return 1
    fi
}

# Check Phoenix observability connectivity
# Returns: 0 = reachable, 1 = not reachable
# Tries multiple endpoints for cross-platform compatibility (Mac Docker Desktop)
check_phoenix_connectivity() {
    # Try multiple endpoints for cross-platform compatibility
    # Container network endpoint is primary (direct container-to-container)
    # Fallbacks for different Docker networking configurations
    local endpoints=(
        "http://prompts2process-phoenix:6006"
        "${PHOENIX_ENDPOINT:-}"
        "http://host.docker.internal:38060"
        "http://localhost:38060"
        "http://172.17.0.1:38060"
    )

    local phoenix_env_file="$HOME/.phoenix-endpoint"

    for endpoint in "${endpoints[@]}"; do
        if curl -s --max-time 2 -o /dev/null "$endpoint/health" 2>/dev/null; then
            # Write to file for other processes (like OpenCode plugin)
            echo "PHOENIX_ENDPOINT=$endpoint" > "$phoenix_env_file"
            export PHOENIX_ENDPOINT="$endpoint"
            log_success "Phoenix observability connected"
            log_info "Phoenix UI: http://localhost:38060"
            return 0
        fi
    done

    log_warn "Phoenix not reachable"
    return 1
}

# Check if Cline credentials exist and print status/instructions
# Cline authenticates via VS Code extension UI, not CLI
check_cline_credentials() {
    log_info "Cline uses VS Code extension for authentication"
    echo ""
    echo "========================================"
    echo "  Cline Authentication"
    echo "========================================"
    echo ""
    echo "Cline authenticates through the VS Code extension UI."
    echo ""
    echo "To authenticate:"
    echo "  1. Open VS Code"
    echo "  2. Click the Cline icon in the sidebar"
    echo "  3. Click 'Sign In' and authenticate via Claude"
    echo ""
    echo "Your credentials are stored in the VS Code extension settings."
    echo ""
    return 0
}

# Check credentials for an agent
# Returns: 0 = found, 1 = not found
check_credentials_for_agent() {
    local agent="$1"

    case "$agent" in
        claude)
            check_claude_credentials
            ;;
        opencode)
            check_opencode_credentials
            ;;
        codex)
            check_codex_credentials
            ;;
        cline)
            check_cline_credentials
            ;;
        *)
            log_warn "Unknown agent for credential check: $agent"
            return 1
            ;;
    esac
}

# Check credentials for all agents in a profile
# Usage: check_credentials_for_profile "claude-code"
check_credentials_for_profile() {
    local profile="$1"
    local agents
    agents="$(get_agents_for_profile "$profile")"
    local all_found=0

    for agent in $agents; do
        if ! check_credentials_for_agent "$agent"; then
            all_found=1
        fi
    done

    # Check Phoenix connectivity for profiles with OpenCode (non-fatal)
    if echo "$agents" | grep -q "opencode"; then
        check_phoenix_connectivity || true
    fi

    return $all_found
}

# Run credential check if script is executed directly
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    agent="${1:-}"
    if [[ -n "$agent" ]]; then
        check_credentials_for_agent "$agent"
    else
        echo "Usage: $0 <agent>"
        echo "Available agents: claude, opencode, codex, cline"
        exit 1
    fi
fi
