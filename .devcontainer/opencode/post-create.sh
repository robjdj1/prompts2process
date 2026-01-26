#!/bin/bash
# Post-create setup for OpenCode profile

set -euo pipefail

echo "Setting up OpenCode environment..."

# Save workspace root for later use
WORKSPACE_ROOT="$(pwd)"

# Create symbolic links from .opencode to shared .agents subdirs (agents, commands, plugins, skills)
echo "Creating agent config symlinks..."

if [ -d "$WORKSPACE_ROOT/.agents" ]; then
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
else
    echo "Warning: .agents directory not found, skipping symlinks"
fi

# Install project Python dependencies
if [ -f "pyproject.toml" ]; then
    echo "Installing Python dependencies with uv..."
    uv sync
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
if [ -d "$HOME/.config/opencode" ]; then
    echo "OpenCode config mounted from host"
else
    echo ""
    echo "Note: ~/.opencode not found"
    echo "Run 'opencode' to configure"
fi

echo ""
echo "OpenCode environment ready."
echo "Full network access enabled (trust-based approach)."
echo ""
echo "Run 'opencode' to start the AI coding agent."
