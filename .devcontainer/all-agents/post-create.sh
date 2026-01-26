#!/bin/bash
# Post-create setup for all agents profile (Claude Code, OpenCode, Codex)

set -euo pipefail

# Save workspace root for later use
WORKSPACE_ROOT="$(pwd)"

echo "Setting up workshop environment with all agents..."

# Create symbolic links from agent config directories to shared .agents subdirs
echo "Creating agent config symlinks..."

if [ -d "$WORKSPACE_ROOT/.agents" ]; then
    # Create .claude directory and symlinks (agents, commands, skills - no plugins)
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

    # Create .opencode directory and symlinks (agents, commands, plugins, skills)
    mkdir -p "$WORKSPACE_ROOT/.opencode"
    for subdir in agents commands plugins skills; do
        if [ -d "$WORKSPACE_ROOT/.agents/$subdir" ]; then
            if [ ! -e "$WORKSPACE_ROOT/.opencode/$subdir" ]; then
                ln -s "../.agents/$subdir" "$WORKSPACE_ROOT/.opencode/$subdir"
                echo "Created symlink: .opencode/$subdir -> .agents/$subdir"
            elif [ -L "$WORKSPACE_ROOT/.opencode/$subdir" ]; then
                echo "Symlink .opencode/$subdir already exists"
            fi
        fi
    done

    # Create .codex directory and symlinks (agents, commands, skills - no plugins)
    mkdir -p "$WORKSPACE_ROOT/.codex"
    for subdir in agents commands skills; do
        if [ -d "$WORKSPACE_ROOT/.agents/$subdir" ]; then
            if [ ! -e "$WORKSPACE_ROOT/.codex/$subdir" ]; then
                ln -s "../.agents/$subdir" "$WORKSPACE_ROOT/.codex/$subdir"
                echo "Created symlink: .codex/$subdir -> .agents/$subdir"
            elif [ -L "$WORKSPACE_ROOT/.codex/$subdir" ]; then
                echo "Symlink .codex/$subdir already exists"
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

# Verify OpenCode installation
if command -v opencode &> /dev/null; then
    echo "OpenCode installed: $(opencode --version 2>/dev/null || echo 'version unknown')"
else
    echo "Warning: OpenCode not found in PATH"
fi

# Verify Codex installation
if command -v codex &> /dev/null; then
    echo "Codex installed: $(codex --version 2>/dev/null || echo 'version unknown')"
else
    echo "Warning: Codex not found in PATH"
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

# Check for Claude credentials using shared helper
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

# Check for OpenCode config
if [ -d "$HOME/.config/opencode" ]; then
    echo "OpenCode config mounted from host"
else
    echo "Note: ~/.config/opencode not found - run 'opencode' to configure"
fi

# Check for Codex credentials using shared helper
CODEX_CREDS_HELPER="$WORKSPACE_ROOT/.devcontainer/codex-credentials.sh"
if [ -f "$CODEX_CREDS_HELPER" ]; then
    source "$CODEX_CREDS_HELPER"
    check_codex_credentials || true
fi

echo ""
echo "Workshop environment ready with all agents."
echo "No firewall restrictions (convenience mode for side-by-side comparison)."
echo ""
echo "Available commands:"
echo "  claude    - Start Claude Code"
echo "  opencode  - Start OpenCode"
echo "  codex     - Start OpenAI Codex"
