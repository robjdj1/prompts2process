#!/bin/bash
# Post-create setup for Claude Code standard profile (no firewall)

set -euo pipefail

# Save workspace root for later use
WORKSPACE_ROOT="$(pwd)"

echo "Setting up Claude Code (Standard) environment..."

# Create symbolic links from .claude to shared .agents subdirs (agents, commands, skills - no plugins)
echo "Creating agent config symlinks..."

if [ -d "$WORKSPACE_ROOT/.agents" ]; then
    mkdir -p "$WORKSPACE_ROOT/.claude"
    for subdir in agents commands skills; do
        if [ -d "$WORKSPACE_ROOT/.agents/$subdir" ]; then
            if [ ! -e "$WORKSPACE_ROOT/.claude/$subdir" ]; then
                ln -s "../.agents/$subdir" "$WORKSPACE_ROOT/.claude/$subdir"
                echo "Created symlink: .claude/$subdir -> .agents/$subdir"
            elif [ -L "$WORKSPACE_ROOT/.claude/$subdir" ]; then
                echo "Symlink .claude/$subdir already exists"
            fi
        fi
    done
else
    echo "Warning: .agents directory not found, skipping symlinks"
fi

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

# Check for Claude credentials using shared helper (non-fatal)
CREDS_HELPER="$WORKSPACE_ROOT/.devcontainer/claude-credentials.sh"
if [ -f "$CREDS_HELPER" ]; then
    source "$CREDS_HELPER"
    check_claude_credentials || true
else
    echo "Note: Claude credentials helper not found, checking manually..."
    if [ -f "$HOME/.claude/auth.json" ] || [ -f "$HOME/.claude/.credentials.json" ]; then
        echo "Claude credentials found"
    else
        echo "Run 'claude' to authenticate"
    fi
fi

echo ""
echo "Claude Code (Standard) environment ready."
echo "Full network access enabled (no firewall restrictions)."
echo ""
echo "Run 'claude' to start the AI coding agent."
