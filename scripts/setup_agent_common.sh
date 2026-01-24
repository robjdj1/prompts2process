#!/usr/bin/env bash
set -euo pipefail

# Shared functions for agent setup scripts
# This file is sourced by setup_claude.sh and setup_opencode.sh

# Get script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Function to check if a CLI tool is installed
check_cli_installed() {
    local cli_tool="$1"
    if ! command -v "$cli_tool" &> /dev/null; then
        echo "Error: $cli_tool CLI is not installed or not in PATH"
        exit 1
    fi
    echo "$cli_tool CLI found: $(command -v "$cli_tool")"
}

# Function to check if symbolic link exists and handle different cases
check_symbolic_link() {
    local link_name="$1"
    if [[ -L "$PROJECT_ROOT/$link_name" ]]; then
        echo "Symbolic link $link_name already exists"
        exit 0
    fi
    if [[ -e "$PROJECT_ROOT/$link_name" ]]; then
        echo "Error: $link_name exists but is not a symbolic link"
        exit 1
    fi
}

# Function to create symbolic link to .agents
create_agent_link() {
    local link_name="$1"
    ln -s .agents "$PROJECT_ROOT/$link_name"
    echo "Created symbolic link: $link_name -> .agents"
}

# Main setup function that coordinates the entire process
setup_agent_link() {
    local cli_tool="$1"
    local link_name="$2"
    
    # Check if CLI tool is installed
    check_cli_installed "$cli_tool"
    
    # Check symbolic link status
    check_symbolic_link "$link_name"
    
    # Create the symbolic link
    create_agent_link "$link_name"
}