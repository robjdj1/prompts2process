#!/bin/bash
# Common utilities for devcontainer test scripts

check_prerequisites() {
    if ! command -v devcontainer &> /dev/null; then
        echo "Error: 'devcontainer' CLI not found."
        echo "Install it with: npm install -g @devcontainers/cli"
        exit 1
    fi

    if ! command -v docker &> /dev/null; then
        echo "Error: 'docker' not found."
        echo "Install Docker Desktop or Docker Engine first."
        exit 1
    fi
}
