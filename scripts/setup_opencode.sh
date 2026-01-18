#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

if ! command -v opencode &> /dev/null; then
    echo "Error: opencode CLI is not installed or not in PATH"
    exit 1
fi

echo "opencode CLI found: $(command -v opencode)"

if [[ -L "$PROJECT_ROOT/.opencode" ]]; then
    echo "Symbolic link .opencode already exists"
    exit 0
fi

if [[ -e "$PROJECT_ROOT/.opencode" ]]; then
    echo "Error: .opencode exists but is not a symbolic link"
    exit 1
fi

ln -s .agents "$PROJECT_ROOT/.opencode"
echo "Created symbolic link: .opencode -> .agents"
