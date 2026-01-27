#!/bin/bash
# Start Phoenix observability server (runs on host)
# Skips in CI, idempotent (checks if already running)
set -euo pipefail

# Skip in CI environments
[[ -n "${CI:-}" ]] && exit 0

# Resolve paths relative to script location
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="$SCRIPT_DIR/../../docker/docker-compose.phoenix.yml"

# Check if docker is available
if ! command -v docker &>/dev/null; then
    echo "[Phoenix] Docker not available, skipping" >&2
    exit 0
fi

# Network for container-to-container communication
PHOENIX_NETWORK="prompts2process_phoenix-network"

# Ensure network exists (creates if missing, allows devcontainers to connect)
if ! docker network inspect "$PHOENIX_NETWORK" &>/dev/null; then
    echo "[Phoenix] Creating network: $PHOENIX_NETWORK"
    docker network create --driver bridge "$PHOENIX_NETWORK" || true
fi

# Check if already running (idempotent)
if docker ps --filter name=prompts2process-phoenix -q 2>/dev/null | grep -q .; then
    echo "[Phoenix] Already running"
    exit 0
fi

# Verify compose file exists
if [[ ! -f "$COMPOSE_FILE" ]]; then
    echo "[Phoenix] Compose file not found: $COMPOSE_FILE" >&2
    exit 0
fi

# Start Phoenix
echo "[Phoenix] Starting..."
if docker compose -f "$COMPOSE_FILE" up -d; then
    echo "[Phoenix] Containers started, waiting for health..."
    # Wait for Phoenix to be healthy (up to 45s)
    for i in {1..9}; do
        if docker compose -f "$COMPOSE_FILE" ps --format json 2>/dev/null | grep -q '"Health":"healthy"'; then
            echo "[Phoenix] Ready"
            exit 0
        fi
        sleep 5
    done
    echo "[Phoenix] Started (health check pending)"
else
    echo "[Phoenix] Failed to start (non-fatal)" >&2
fi
