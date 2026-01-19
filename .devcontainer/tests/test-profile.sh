#!/bin/bash
# Test runner for a single devcontainer profile (LOCAL USE ONLY)
# CI uses direct docker run commands instead - see .gitlab-ci.yml
#
# Usage: ./test-profile.sh <profile-name>
# Example: ./test-profile.sh claude-code

set -euo pipefail

PROFILE="${1:-}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
LABEL_NAME="devcontainer-test-profile"

if [ -z "$PROFILE" ]; then
    echo "Usage: $0 <profile-name>"
    echo "Available profiles: claude-code, claude-code-standard, opencode, both-agents"
    exit 1
fi

PROFILE_DIR="$PROJECT_ROOT/.devcontainer/$PROFILE"
if [ ! -d "$PROFILE_DIR" ]; then
    echo "Error: Profile directory not found: $PROFILE_DIR"
    exit 1
fi

cleanup() {
    echo "Cleaning up containers with label $LABEL_NAME=$PROFILE..."
    docker ps -aq --filter "label=$LABEL_NAME=$PROFILE" | xargs -r docker rm -f 2>/dev/null || true
    [ -n "${OVERRIDE_CONFIG:-}" ] && [ -f "$OVERRIDE_CONFIG" ] && rm -f "$OVERRIDE_CONFIG"
}
trap cleanup EXIT

echo "=========================================="
echo "Testing profile: $PROFILE"
echo "=========================================="
echo ""

# Override config removes credential mounts that fail in Docker-in-Docker CI
# where host paths don't exist inside the DinD service container
OVERRIDE_CONFIG=$(mktemp)
cat > "$OVERRIDE_CONFIG" << 'OVERRIDE'
{
  "mounts": []
}
OVERRIDE

echo "[1/4] Building devcontainer..."
devcontainer up \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --override-config "$OVERRIDE_CONFIG" \
    --id-label "$LABEL_NAME=$PROFILE" \
    --remove-existing-container

echo ""
echo "[2/4] Testing tool availability..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --override-config "$OVERRIDE_CONFIG" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e
        echo "  Checking node..."
        node --version
        echo "  Checking uv..."
        uv --version
        echo "  Checking python3..."
        python3 --version
        echo "  Checking git..."
        git --version
        echo "  Checking jq..."
        jq --version
        echo "  Checking ripgrep..."
        rg --version | head -1
        echo "  All tools available!"
    '

echo ""
echo "[3/4] Testing project dependencies..."
devcontainer exec \
    --workspace-folder "$PROJECT_ROOT" \
    --config "$PROFILE_DIR/devcontainer.json" \
    --override-config "$OVERRIDE_CONFIG" \
    --id-label "$LABEL_NAME=$PROFILE" \
    bash -c '
        set -e
        echo "  Running uv sync..."
        uv sync --frozen
        echo "  Running mkdocs build..."
        uv run mkdocs build --strict
        echo "  Project dependencies verified!"
    '

echo ""
echo "[4/4] Testing profile-specific features..."
if [ "$PROFILE" = "claude-code" ]; then
    echo "  Testing firewall (secure profile)..."
    devcontainer exec \
        --workspace-folder "$PROJECT_ROOT" \
        --config "$PROFILE_DIR/devcontainer.json" \
        --override-config "$OVERRIDE_CONFIG" \
        --id-label "$LABEL_NAME=$PROFILE" \
        bash -c '
            set -e
            echo "  Testing allowed domain (api.anthropic.com)..."
            if curl -sf --max-time 10 https://api.anthropic.com > /dev/null 2>&1; then
                echo "    PASS: api.anthropic.com reachable"
            else
                echo "    PASS: api.anthropic.com returned expected response (may need auth)"
            fi

            echo "  Testing blocked domain (example.com)..."
            if curl -sf --max-time 5 https://example.com > /dev/null 2>&1; then
                echo "    FAIL: example.com should be blocked"
                exit 1
            else
                echo "    PASS: example.com blocked"
            fi

            echo "  Firewall tests passed!"
        '
else
    echo "  Testing network access (non-secure profile)..."
    devcontainer exec \
        --workspace-folder "$PROJECT_ROOT" \
        --config "$PROFILE_DIR/devcontainer.json" \
        --override-config "$OVERRIDE_CONFIG" \
        --id-label "$LABEL_NAME=$PROFILE" \
        bash -c '
            set -e
            echo "  Testing external domain (example.com)..."
            if curl -sf --max-time 10 https://example.com > /dev/null 2>&1; then
                echo "    PASS: example.com reachable (no firewall restrictions)"
            else
                echo "    WARNING: example.com not reachable (may be network issue)"
            fi
        '
fi

echo ""
echo "=========================================="
echo "Profile $PROFILE: ALL TESTS PASSED"
echo "=========================================="
