#!/bin/bash
# Common utilities for devcontainer scripts
# Provides logging, color output, and prerequisite checking

# Color definitions (disable if not in terminal)
if [[ -t 1 ]]; then
    RED='\033[0;31m'
    GREEN='\033[0;32m'
    YELLOW='\033[1;33m'
    BLUE='\033[0;34m'
    NC='\033[0m' # No Color
else
    RED=''
    GREEN=''
    YELLOW=''
    BLUE=''
    NC=''
fi

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $*"
}

log_success() {
    echo -e "${GREEN}[OK]${NC} $*"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $*"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $*"
}

# Check prerequisites for devcontainer operations
check_prerequisites() {
    if ! command -v devcontainer &>/dev/null; then
        log_error "'devcontainer' CLI not found."
        echo "Install it with: npm install -g @devcontainers/cli"
        return 1
    fi

    if ! command -v docker &>/dev/null; then
        log_error "'docker' not found."
        echo "Install Docker Desktop or Docker Engine first."
        return 1
    fi

    return 0
}

# Get the workspace root directory
get_workspace_root() {
    if [[ -n "${WORKSPACE_ROOT:-}" ]]; then
        echo "$WORKSPACE_ROOT"
    else
        pwd
    fi
}

# Get the lib directory path
get_lib_dir() {
    local script_path="${BASH_SOURCE[1]:-$0}"
    cd "$(dirname "$script_path")" && pwd
}

# Check if running inside a container
is_in_container() {
    [[ -f /.dockerenv ]] || grep -q docker /proc/1/cgroup 2>/dev/null
}
