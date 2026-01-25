#!/bin/bash
# Post-create setup for Claude Code standard profile (no firewall)

set -euo pipefail

echo "Setting up Claude Code (Standard) environment..."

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
    echo ""
    echo "Note: ~/.claude not found or empty"
    echo "Run 'claude' to authenticate"
fi

echo ""
echo "Claude Code (Standard) environment ready."
echo "Full network access enabled (no firewall restrictions)."
echo ""
echo "Run 'claude' to start the AI coding agent."
