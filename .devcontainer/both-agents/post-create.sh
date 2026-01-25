#!/bin/bash
# Post-create setup for combined agents profile

set -euo pipefail

echo "Setting up workshop environment with both agents..."

# Install project Python dependencies
if [ -f "pyproject.toml" ]; then
    echo "Installing Python dependencies with uv..."
    uv sync
fi

# Verify Claude Code installation
if command -v claude &> /dev/null; then
    echo "Claude Code CLI installed: $(claude --version 2>/dev/null || echo 'version unknown')"
else
    echo "Warning: Claude Code CLI not found in PATH"
fi

# Verify OpenCode installation
if command -v opencode &> /dev/null; then
    echo "OpenCode installed: $(opencode --version 2>/dev/null || echo 'version unknown')"
else
    echo "Warning: OpenCode not found in PATH"
fi

# Install sandbox dependencies and Playwright browsers
if [ -d "sandbox/raccoon-rocket-lab" ]; then
    echo "Installing sandbox dependencies..."
    cd sandbox/raccoon-rocket-lab
    bun install --frozen-lockfile

    echo "Installing Playwright browsers..."
    cd apps/client
    bun playwright install --with-deps chromium
    cd ../../..
fi

# Check for credentials
if [ -d "$HOME/.claude" ] && [ -f "$HOME/.claude/.credentials.json" ]; then
    echo "Claude credentials mounted from host"
else
    echo "Note: ~/.claude not found - run 'claude' to authenticate"
fi

if [ -d "$HOME/.config/opencode" ]; then
    echo "OpenCode config mounted from host"
else
    echo "Note: ~/.opencode not found - run 'opencode' to configure"
fi

echo ""
echo "Workshop environment ready with both agents."
echo "No firewall restrictions (convenience mode for side-by-side comparison)."
echo ""
echo "Available commands:"
echo "  claude    - Start Claude Code"
echo "  opencode  - Start OpenCode"
