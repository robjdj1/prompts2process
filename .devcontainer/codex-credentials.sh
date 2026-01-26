#!/bin/bash
# Shared credential helper for OpenAI Codex in devcontainers
# This script provides common functions for credential checking and setup instructions

CODEX_DIR="${CODEX_HOME:-$HOME/.codex}"
# Check for auth.json (authentication) and config.toml (optional configuration)
AUTH_FILE="$CODEX_DIR/auth.json"
CONFIG_FILE="$CODEX_DIR/config.toml"

# Check if Codex credentials exist and print status/instructions
check_codex_credentials() {
    if [ -f "$AUTH_FILE" ]; then
        echo "Codex credentials found"
        if [ -f "$CONFIG_FILE" ]; then
            echo "Codex configuration found"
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

# Ensure Codex directory exists with correct permissions
ensure_codex_dir() {
    if [ ! -d "$CODEX_DIR" ]; then
        mkdir -p "$CODEX_DIR"
        chmod 700 "$CODEX_DIR"
    fi
}

# Run check if script is executed directly
if [ "${BASH_SOURCE[0]}" == "${0}" ]; then
    check_codex_credentials
fi
