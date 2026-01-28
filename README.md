# Prompts to Process

Companion repo for AI Symposium 2026 - Huntsville, AL

Configurations, tools, and a sandbox app for engineering agentic development environments.

**Docs:** https://cfi-pub.gitlab.io/prompts2process/

## Quick Start

1. Clone: `git clone <repo-url> && cd prompts2process`
2. Open in VS Code, accept "Reopen in Container" prompt
3. Run: `make web`

Client: http://localhost:35806 | Server: http://localhost:35800

## Structure

| Directory | Purpose |
|-----------|---------|
| `.agents/` | Skills, commands, hooks, specs |
| `sandbox/` | Raccoon Rocket Lab demo app |
| `docs/` | Workshop documentation source |
| `.devcontainer/` | Container environment configs |

## Commands

| Command | Description |
|---------|-------------|
| `make web` | Start sandbox app |
| `make test` | Run all tests |
| `make doc-serve` | Start docs server (port 35101) |

## Topics

Covers [runtimes, skills, hooks, MCP, monitoring, sandboxing, worktrees, and testing](https://cfi-pub.gitlab.io/prompts2process/concepts/).

## License

Apache 2.0
