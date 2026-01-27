#!/bin/bash
# Setup OpenCode directory with symlinks to .agents subdirectories
# Standalone wrapper for manual execution - uses lib/setup.sh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LIB_DIR="$SCRIPT_DIR/../lib"

source "$LIB_DIR/common.sh"
source "$LIB_DIR/profiles.sh"
source "$LIB_DIR/setup.sh"

export WORKSPACE_ROOT="${WORKSPACE_ROOT:-$(cd "$SCRIPT_DIR/../.." && pwd)}"

setup_opencode_directory
echo "OpenCode setup complete"
