#!/bin/bash
# Profile definitions - THE authoritative source for all profile metadata
# This file is the single source of truth for devcontainer profile configurations

# shellcheck source=common.sh
source "$(dirname "${BASH_SOURCE[0]}")/common.sh" 2>/dev/null || true

# All available devcontainer profiles
DEVCONTAINER_PROFILES=(
    "claude-code"
    "claude-code-standard"
    "opencode"
    "both-agents"
    "codex"
    "all-agents"
)

# Profile to agents mapping
# Key: profile name, Value: space-separated list of agents
declare -A PROFILE_AGENTS=(
    [claude-code]="claude"
    [claude-code-standard]="claude"
    [opencode]="opencode"
    [both-agents]="claude opencode"
    [codex]="codex"
    [all-agents]="claude opencode codex"
)

# Profile to Dockerfile mapping
declare -A PROFILE_DOCKERFILE=(
    [claude-code]="Dockerfile.secure"
    [claude-code-standard]="Dockerfile"
    [opencode]="Dockerfile"
    [both-agents]="Dockerfile"
    [codex]="Dockerfile"
    [all-agents]="Dockerfile"
)

# Agent to symlink subdirectories mapping
# Key: agent config directory name, Value: space-separated subdirs to symlink
declare -A AGENT_SYMLINK_SUBDIRS=(
    [claude]="agents commands skills"
    [opencode]="agents commands plugins skills"
    [codex]="commands skills"
)

# Agent to config directory mapping
declare -A AGENT_CONFIG_DIR=(
    [claude]=".claude"
    [opencode]=".opencode"
    [codex]=".codex"
)

# Agent to CLI command mapping
declare -A AGENT_CLI_CMD=(
    [claude]="claude"
    [opencode]="opencode"
    [codex]="codex"
)

# Profile descriptions for display
declare -A PROFILE_DESCRIPTION=(
    [claude-code]="Claude Code (Secure) - with firewall restrictions"
    [claude-code-standard]="Claude Code (Standard) - full network access"
    [opencode]="OpenCode - trust-based approach"
    [both-agents]="Both Agents - Claude Code and OpenCode"
    [codex]="Codex - OpenAI coding agent"
    [all-agents]="All Agents - Claude Code, OpenCode, and Codex"
)

# Get agents for a profile
# Usage: get_agents_for_profile "claude-code"
get_agents_for_profile() {
    local profile="$1"
    echo "${PROFILE_AGENTS[$profile]:-}"
}

# Get Dockerfile for a profile
# Usage: get_dockerfile_for_profile "claude-code"
get_dockerfile_for_profile() {
    local profile="$1"
    echo "${PROFILE_DOCKERFILE[$profile]:-Dockerfile}"
}

# Get symlink subdirectories for an agent
# Usage: get_symlink_subdirs "claude"
get_symlink_subdirs() {
    local agent="$1"
    echo "${AGENT_SYMLINK_SUBDIRS[$agent]:-}"
}

# Get config directory for an agent
# Usage: get_config_dir "claude"
get_config_dir() {
    local agent="$1"
    echo "${AGENT_CONFIG_DIR[$agent]:-}"
}

# Get CLI command for an agent
# Usage: get_cli_cmd "claude"
get_cli_cmd() {
    local agent="$1"
    echo "${AGENT_CLI_CMD[$agent]:-}"
}

# Get profile description
# Usage: get_profile_description "claude-code"
get_profile_description() {
    local profile="$1"
    echo "${PROFILE_DESCRIPTION[$profile]:-$profile}"
}

# Check if profile has firewall
# Usage: has_firewall "claude-code" && echo "Has firewall"
has_firewall() {
    local profile="$1"
    [[ "$profile" == "claude-code" ]]
}

# Validate profile name
# Usage: validate_profile "claude-code" || exit 1
validate_profile() {
    local profile="$1"
    local found=false

    for p in "${DEVCONTAINER_PROFILES[@]}"; do
        if [[ "$p" == "$profile" ]]; then
            found=true
            break
        fi
    done

    if [[ "$found" != "true" ]]; then
        log_error "Invalid profile: $profile"
        echo "Available profiles: ${DEVCONTAINER_PROFILES[*]}"
        return 1
    fi
    return 0
}

# List all profiles
list_profiles() {
    for profile in "${DEVCONTAINER_PROFILES[@]}"; do
        echo "$profile"
    done
}

# Print profile summary
print_profile_summary() {
    local profile="$1"
    echo "Profile: $profile"
    echo "  Description: $(get_profile_description "$profile")"
    echo "  Dockerfile: $(get_dockerfile_for_profile "$profile")"
    echo "  Agents: $(get_agents_for_profile "$profile")"
    has_firewall "$profile" && echo "  Firewall: enabled" || echo "  Firewall: disabled"
}
