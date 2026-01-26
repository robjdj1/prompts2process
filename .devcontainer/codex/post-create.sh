#!/bin/bash
# Post-create setup for Codex profile

set -euo pipefail

echo "Setting up Codex environment..."

# Save workspace root for later use
WORKSPACE_ROOT="$(pwd)"

# Create symbolic links from .codex to shared .agents subdirs (agents, commands, skills)
echo "Creating agent config symlinks..."

if [ -d "$WORKSPACE_ROOT/.agents" ]; then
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

# Check for credentials
CREDS_HELPER="$WORKSPACE_ROOT/.devcontainer/codex-credentials.sh"
if [ -f "$CREDS_HELPER" ]; then
    source "$CREDS_HELPER"
    check_codex_credentials || true
fi

echo ""
echo "Codex environment ready."
echo "Full network access enabled (trust-based approach)."
echo ""
echo "Run 'codex' to start the AI coding agent."
