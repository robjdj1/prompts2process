#!/bin/bash
# Post-create setup for Claude Code standard profile (no firewall)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LIB_DIR="$SCRIPT_DIR/../lib"

# Source library files
source "$LIB_DIR/common.sh"
source "$LIB_DIR/profiles.sh"
source "$LIB_DIR/setup.sh"
source "$LIB_DIR/credentials.sh"

PROFILE="claude-code-standard"
export WORKSPACE_ROOT="${WORKSPACE_ROOT:-$(pwd)}"

# Run setup
run_profile_setup "$PROFILE"

# Check credentials (non-fatal)
check_credentials_for_profile "$PROFILE" || true

# Print ready message
print_ready_message "$PROFILE"
