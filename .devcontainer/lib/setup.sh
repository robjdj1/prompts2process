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
        # Cline uses "workflows" which maps to .agents/commands
        local source_subdir="$subdir"
        if [[ "$agent" == "cline" && "$subdir" == "workflows" ]]; then
            source_subdir="commands"
        fi

        if [[ -d "$source_dir/$source_subdir" ]]; then
            if [[ ! -e "$target_dir/$subdir" ]]; then
                ln -s "../.agents/$source_subdir" "$target_dir/$subdir"
                log_info "Created symlink: $config_dir/$subdir -> .agents/$source_subdir"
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

# Setup OpenCode directory with symlinks to .agents subdirectories
# Creates: agents, commands, skills symlinks, plugin dist file symlinks, and package.json
# Usage: setup_opencode_directory
setup_opencode_directory() {
    local workspace_root
    workspace_root="$(get_workspace_root)"
    local opencode_dir="$workspace_root/.opencode"
    local agents_dir="$workspace_root/.agents"

    if [[ ! -d "$agents_dir" ]]; then
        log_warn ".agents directory not found, skipping OpenCode setup"
        return 0
    fi

    # Remove old monolithic symlink if it exists (migration from .opencode -> .agents)
    if [[ -L "$opencode_dir" ]]; then
        rm -f "$opencode_dir"
        log_info "Removed legacy .opencode symlink"
    fi

    mkdir -p "$opencode_dir/plugins"

    # Copy runtime package.json for plugin dependencies
    local source_pkg="$agents_dir/runtime-files/opencode-package.json"
    local target_pkg="$opencode_dir/package.json"
    if [[ -f "$source_pkg" ]]; then
        cp "$source_pkg" "$target_pkg"
        log_info "Copied package.json to .opencode/"
    fi

    # Symlink directories: agents, commands, skills
    for dir in agents commands skills; do
        local target="$agents_dir/$dir"
        local link="$opencode_dir/$dir"

        if [[ -d "$target" ]]; then
            [[ -L "$link" ]] && rm -f "$link"
            ln -s "../.agents/$dir" "$link"
            log_info "Created symlink: .opencode/$dir -> .agents/$dir"
        fi
    done

    # Symlink plugin dist files
    # Finds all .js files in .agents/plugins/*/dist/ and links them to .opencode/plugins/
    for dist_dir in "$agents_dir"/plugins/*/dist; do
        [[ -d "$dist_dir" ]] || continue

        for js_file in "$dist_dir"/*.js; do
            [[ -f "$js_file" ]] || continue

            local filename
            filename="$(basename "$js_file")"
            local plugin_name
            plugin_name="$(basename "$(dirname "$dist_dir")")"
            local link="$opencode_dir/plugins/$filename"
            local relative_target="../../.agents/plugins/$plugin_name/dist/$filename"

            [[ -L "$link" ]] && rm -f "$link"
            ln -s "$relative_target" "$link"
            log_info "Linked plugin: $filename"
        done
    done
}

# Setup Claude runtime files (settings.json)
# Usage: setup_claude_runtime_files
setup_claude_runtime_files() {
    local workspace_root
    workspace_root="$(get_workspace_root)"
    local claude_dir="$workspace_root/.claude"
    local agents_dir="$workspace_root/.agents"

    if [[ ! -d "$agents_dir" ]]; then
        log_warn ".agents directory not found, skipping Claude runtime files setup"
        return 0
    fi

    mkdir -p "$claude_dir"

    # Copy runtime settings.json
    local source_settings="$agents_dir/runtime-files/claude-settings.json"
    local target_settings="$claude_dir/settings.json"
    if [[ -f "$source_settings" ]]; then
        cp "$source_settings" "$target_settings"
        log_info "Copied settings.json to .claude/"
    fi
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
    local has_cli_agents=false
    for agent in $agents; do
        local cli_cmd
        cli_cmd="$(get_cli_cmd "$agent")"
        if [[ -n "$cli_cmd" ]]; then
            has_cli_agents=true
            echo "  $cli_cmd - Start $(echo "$agent" | sed 's/claude/Claude Code/;s/opencode/OpenCode/;s/codex/Codex/')"
        fi
    done

    # Show VS Code extension info for agents without CLIs
    local has_extension_agents=false
    for agent in $agents; do
        local cli_cmd
        cli_cmd="$(get_cli_cmd "$agent")"
        if [[ -z "$cli_cmd" ]]; then
            if [[ "$has_extension_agents" == "false" ]]; then
                echo ""
                echo "VS Code extensions:"
                has_extension_agents=true
            fi
            echo "  $(echo "$agent" | sed 's/cline/Cline/') - Use via VS Code extension panel"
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

    # Setup OpenCode directory if profile includes opencode
    local agents
    agents="$(get_agents_for_profile "$profile")"
    if [[ "$agents" == *"opencode"* ]]; then
        setup_opencode_directory || true
    fi

    # Setup Claude runtime files if profile includes claude
    if [[ "$agents" == *"claude"* ]]; then
        setup_claude_runtime_files || true
    fi

    install_python_deps || true
    install_sandbox_deps || true

    # Required - CLI must be available for devcontainer to be functional
    verify_clis_for_profile "$profile"
}
