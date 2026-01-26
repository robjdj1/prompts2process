#!/bin/bash
# Setup functions for devcontainer post-create scripts
# Provides symlink creation, dependency installation, and CLI verification

# shellcheck source=common.sh
source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

# shellcheck source=profiles.sh
source "$(dirname "${BASH_SOURCE[0]}")/profiles.sh"

# Setup agent symlinks from .agents directory
# Usage: setup_agent_symlinks "claude" "agents" "commands" "skills"
# Or: setup_agent_symlinks_for_agent "claude"
setup_agent_symlinks() {
    local agent="$1"
    shift
    local subdirs=("$@")
    local workspace_root
    workspace_root="$(get_workspace_root)"
    local config_dir
    config_dir="$(get_config_dir "$agent")"

    if [[ -z "$config_dir" ]]; then
        log_warn "Unknown agent: $agent"
        return 1
    fi

    local target_dir="$workspace_root/$config_dir"
    local source_dir="$workspace_root/.agents"

    if [[ ! -d "$source_dir" ]]; then
        log_warn ".agents directory not found, skipping symlinks for $agent"
        return 0
    fi

    mkdir -p "$target_dir"

    for subdir in "${subdirs[@]}"; do
        if [[ -d "$source_dir/$subdir" ]]; then
            if [[ ! -e "$target_dir/$subdir" ]]; then
                ln -s "../.agents/$subdir" "$target_dir/$subdir"
                log_info "Created symlink: $config_dir/$subdir -> .agents/$subdir"
            elif [[ -L "$target_dir/$subdir" ]]; then
                log_info "Symlink $config_dir/$subdir already exists"
            fi
        fi
    done
}

# Setup symlinks for an agent using profile definitions
# Usage: setup_agent_symlinks_for_agent "claude"
setup_agent_symlinks_for_agent() {
    local agent="$1"
    local subdirs
    subdirs="$(get_symlink_subdirs "$agent")"

    if [[ -z "$subdirs" ]]; then
        log_warn "No symlink subdirs defined for agent: $agent"
        return 1
    fi

    # shellcheck disable=SC2086
    setup_agent_symlinks "$agent" $subdirs
}

# Setup symlinks for all agents in a profile
# Usage: setup_symlinks_for_profile "claude-code"
setup_symlinks_for_profile() {
    local profile="$1"
    local agents
    agents="$(get_agents_for_profile "$profile")"

    if [[ -z "$agents" ]]; then
        log_warn "No agents defined for profile: $profile"
        return 0
    fi

    local workspace_root
    workspace_root="$(get_workspace_root)"

    if [[ ! -d "$workspace_root/.agents" ]]; then
        log_warn ".agents directory not found, skipping symlinks"
        return 0
    fi

    log_info "Creating agent config symlinks..."

    for agent in $agents; do
        setup_agent_symlinks_for_agent "$agent"
    done
}

# Install Python dependencies using uv
# Usage: install_python_deps
install_python_deps() {
    local workspace_root
    workspace_root="$(get_workspace_root)"

    if [[ -f "$workspace_root/pyproject.toml" ]]; then
        log_info "Installing Python dependencies with uv..."
        (cd "$workspace_root" && uv sync --frozen)
    fi
}

# Install sandbox dependencies using bun
# Usage: install_sandbox_deps
install_sandbox_deps() {
    local workspace_root
    workspace_root="$(get_workspace_root)"
    local sandbox_dir="$workspace_root/sandbox/raccoon-rocket-lab"

    if [[ -d "$sandbox_dir" ]]; then
        log_info "Installing sandbox dependencies..."
        (cd "$sandbox_dir" && bun install --frozen-lockfile)
    fi
}

# Verify CLI is installed and print version
# Usage: verify_cli "claude"
verify_cli() {
    local cmd="$1"
    if command -v "$cmd" &>/dev/null; then
        local version
        version=$("$cmd" --version 2>/dev/null || echo "version unknown")
        log_success "$cmd installed: $version"
        return 0
    else
        log_error "$cmd not found in PATH - devcontainer build failure"
        return 1
    fi
}

# Verify all CLIs for a profile
# Usage: verify_clis_for_profile "claude-code"
verify_clis_for_profile() {
    local profile="$1"
    local agents
    agents="$(get_agents_for_profile "$profile")"

    for agent in $agents; do
        local cli_cmd
        cli_cmd="$(get_cli_cmd "$agent")"
        if [[ -n "$cli_cmd" ]]; then
            verify_cli "$cli_cmd"
        fi
    done
}

# Print ready message for a profile
# Usage: print_ready_message "claude-code"
print_ready_message() {
    local profile="$1"
    local agents
    agents="$(get_agents_for_profile "$profile")"

    echo ""
    echo "$(get_profile_description "$profile") environment ready."

    if has_firewall "$profile"; then
        echo "Firewall will be initialized on container start."
    else
        echo "Full network access enabled."
    fi

    echo ""
    echo "Available commands:"
    for agent in $agents; do
        local cli_cmd
        cli_cmd="$(get_cli_cmd "$agent")"
        if [[ -n "$cli_cmd" ]]; then
            echo "  $cli_cmd - Start $(echo "$agent" | sed 's/claude/Claude Code/;s/opencode/OpenCode/;s/codex/Codex/')"
        fi
    done
}

# Run full setup for a profile
# Usage: run_profile_setup "claude-code"
run_profile_setup() {
    local profile="$1"

    if ! validate_profile "$profile"; then
        return 1
    fi

    log_info "Setting up $(get_profile_description "$profile") environment..."

    # Optional operations - failures are not fatal
    setup_symlinks_for_profile "$profile" || true
    install_python_deps || true
    install_sandbox_deps || true

    # Required - CLI must be available for devcontainer to be functional
    verify_clis_for_profile "$profile"
}
