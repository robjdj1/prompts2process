#!/usr/bin/env bash
set -euo pipefail

# Source the shared common functions
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
source "$SCRIPT_DIR/setup_agent_common.sh"

# Call the shared setup function with opencode-specific parameters
setup_agent_link "opencode" ".opencode"
