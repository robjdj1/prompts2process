#!/bin/bash
# Start Phoenix observability server (runs on host)
# Skips in CI, idempotent (checks if already running)
set -euo pipefail

# Skip in CI environments
[[ -n "${CI:-}" ]] && exit 0

# Resolve paths relative to script location
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE_FILE="$SCRIPT_DIR/../../docker/docker-compose.phoenix.yml"

# Check if already running (idempotent)
if docker ps --filter name=prompts2process-phoenix -q | grep -q .; then
    exit 0
fi

# Start Phoenix (fail gracefully)
docker compose -f "$COMPOSE_FILE" up -d 2>/dev/null || true
