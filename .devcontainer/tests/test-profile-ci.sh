#!/bin/bash
# CI smoke test runner for devcontainer profiles
# Uses pre-built Docker images (not devcontainer CLI)
#
# Usage: ./test-profile-ci.sh <profile> <image-name>
# Example: ./test-profile-ci.sh claude-code devcontainer-claude-code
#
# Environment:
#   CI_PROJECT_DIR - Required. Path to the project workspace to mount.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../lib/profiles.sh"

PROFILE="${1:-}"
IMAGE="${2:-}"

# Validation
if [[ -z "$PROFILE" ]]; then
    echo "Usage: $0 <profile> <image>"
    echo "Example: $0 claude-code devcontainer-claude-code"
    exit 1
fi

if ! validate_profile "$PROFILE"; then
    exit 1
fi

if [[ -z "$IMAGE" ]]; then
    echo "Error: image name required"
    exit 1
fi

if [[ -z "${CI_PROJECT_DIR:-}" ]]; then
    echo "Error: CI_PROJECT_DIR environment variable required"
    exit 1
fi

# Determine test flags from profile
AGENTS=$(get_agents_for_profile "$PROFILE")
HAS_FIREWALL=$(has_firewall "$PROFILE" && echo "true" || echo "false")

echo "Testing profile: $PROFILE (image: $IMAGE)"
echo "Agents: $AGENTS | Firewall: $HAS_FIREWALL"
echo ""

# Stage 1: Base Tools
echo "=== Stage 1: Base Tools ==="
docker run --rm "$IMAGE" bash -c '
    node --version &&
    uv --version &&
    python3 --version &&
    bun --version &&
    git --version &&
    jq --version &&
    rg --version
'

# Stage 2: Agent CLIs
echo "=== Stage 2: Agent CLIs ==="
for agent in $AGENTS; do
    cli_cmd=$(get_cli_cmd "$agent")
    echo "Checking $cli_cmd..."
    docker run --rm "$IMAGE" "$cli_cmd" --version
done

# Stage 3: Firewall Tools (secure profile only)
# Note: iptables/ipset require kernel capabilities to execute, so we only verify
# the binaries exist. Actual firewall functionality requires --cap-add=NET_ADMIN
# at container runtime.
echo "=== Stage 3: Firewall Tools ==="
if [[ "$HAS_FIREWALL" == "true" ]]; then
    docker run --rm "$IMAGE" bash -c '
        which iptables && echo "iptables: $(iptables --version)" &&
        which ipset && echo "ipset: installed (requires kernel for --version)" &&
        [ -x /usr/local/bin/init-firewall.sh ] && echo "init-firewall.sh: executable"
    '
else
    echo "Skipped (not a secure profile)"
fi

# Stage 4: Project Dependencies
echo "=== Stage 4: Project Dependencies ==="
docker run --rm -v "$CI_PROJECT_DIR:/workspace" -w /workspace \
    "$IMAGE" bash -c 'uv sync --frozen && uv run mkdocs build'

# Stage 5: Docs Lifecycle
echo "=== Stage 5: Docs Lifecycle ==="
docker run --rm -v "$CI_PROJECT_DIR:/workspace" -w /workspace \
    "$IMAGE" bash -c '
    uv sync --frozen
    make doc-serve-background
    sleep 3
    [ -f .mkdocs.pgid ] || exit 1
    PGID=$(cat .mkdocs.pgid)
    kill -0 -$PGID 2>/dev/null || exit 1
    make doc-stop
    [ ! -f .mkdocs.pgid ] || exit 1
'

# Stage 6: Webapp Lifecycle
echo "=== Stage 6: Webapp Lifecycle ==="
docker run --rm -v "$CI_PROJECT_DIR:/workspace" -w /workspace/sandbox/raccoon-rocket-lab \
    "$IMAGE" bash -c '
    bun install --frozen-lockfile
    make web-background
    sleep 3
    [ -f .webapp.pgid ] || exit 1
    PGID=$(cat .webapp.pgid)
    kill -0 -$PGID 2>/dev/null || exit 1
    make web-down
    [ ! -f .webapp.pgid ] || exit 1
'

# Stage 7: Devtools Infrastructure
echo "=== Stage 7: Devtools Infrastructure ==="
docker run --rm -v "$CI_PROJECT_DIR:/workspace" -w /workspace/sandbox/raccoon-rocket-lab \
    "$IMAGE" bash -c '
    bun install --frozen-lockfile
    [ -f apps/client/stryker.config.mjs ] || exit 1
    [ -f knip.json ] || exit 1
    [ -f biome.json ] || exit 1
    [ -f apps/client/playwright.config.ts ] || exit 1
    bun biome --version
'

echo ""
echo "All stages passed for profile: $PROFILE"
