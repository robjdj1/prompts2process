#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

if ! command -v claude &> /dev/null; then
    echo "Error: claude CLI is not installed or not in PATH"
    exit 1
fi

echo "claude CLI found: $(command -v claude)"

if [[ -L "$PROJECT_ROOT/.claude" ]]; then
    echo "Symbolic link .claude already exists"
    exit 0
fi

if [[ -e "$PROJECT_ROOT/.claude" ]]; then
    echo "Error: .claude exists but is not a symbolic link"
    exit 1
fi

ln -s .agents "$PROJECT_ROOT/.claude"
echo "Created symbolic link: .claude -> .agents"
