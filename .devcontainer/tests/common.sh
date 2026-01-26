#!/bin/bash
# Common utilities for devcontainer test scripts
# This file sources the library and provides backwards compatibility

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LIB_DIR="$SCRIPT_DIR/../lib"

# Source library files
source "$LIB_DIR/common.sh"
source "$LIB_DIR/profiles.sh"

# Backwards compatibility: check_prerequisites is now in lib/common.sh
# The function is already available after sourcing
