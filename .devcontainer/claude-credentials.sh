#!/bin/bash
# Shared credential helper for Claude Code in devcontainers
# This script provides common functions for credential checking and setup instructions

CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
# Check for auth.json (current) or .credentials.json (legacy)
AUTH_FILE="$CLAUDE_DIR/auth.json"
CREDENTIALS_FILE="$CLAUDE_DIR/.credentials.json"

# Check if Claude credentials exist and print status/instructions
check_claude_credentials() {
    if [ -f "$AUTH_FILE" ] || [ -f "$CREDENTIALS_FILE" ]; then
        echo "Claude credentials found"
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

# Ensure Claude directory exists with correct permissions
ensure_claude_dir() {
    if [ ! -d "$CLAUDE_DIR" ]; then
        mkdir -p "$CLAUDE_DIR"
        chmod 700 "$CLAUDE_DIR"
    fi
}

# Run check if script is executed directly
if [ "${BASH_SOURCE[0]}" == "${0}" ]; then
    check_claude_credentials
fi
