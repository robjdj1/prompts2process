# Devcontainers

IDE-native isolation that makes sandboxing transparent to both developers and agents. The agent operates inside a container but sees a normal development environment.

## Why Devcontainers for Agents

Devcontainers solve the friction problem with sandboxing:

- **IDE integration**: VS Code, JetBrains, and other editors connect natively
- **Transparent isolation**: Agents see a full environment, unaware they're contained
- **Portable configuration**: `.devcontainer/` travels with the repository
- **Reproducible environments**: Same setup across machines, CI, and agent executions

The agent doesn't need special sandbox awareness—it just works in an environment that happens to be isolated.

## How It Works

```
┌─────────────────────────────────────┐
│           Host Machine               │
│  ┌───────────────────────────────┐  │
│  │      Docker Container          │  │
│  │  ┌─────────────────────────┐  │  │
│  │  │   Dev Environment        │  │  │
│  │  │   - Language runtimes    │  │  │
│  │  │   - Dependencies         │  │  │
│  │  │   - Tools                │  │  │
│  │  └─────────────────────────┘  │  │
│  │         ↑                      │  │
│  │    Project mount               │  │
│  └───────────────────────────────┘  │
│         ↑                            │
│    VS Code Remote                    │
└─────────────────────────────────────┘
```

1. Docker container runs with a development environment
2. VS Code connects via Remote Containers extension
3. Project directory mounts into the container
4. Agent operates inside the container, seeing isolated filesystem
5. Network, process, and resource limits apply transparently

## Configuration

A minimal `.devcontainer/devcontainer.json`:

```json
{
  "name": "Project Dev",
  "image": "mcr.microsoft.com/devcontainers/base:ubuntu",
  "features": {
    "ghcr.io/devcontainers/features/python:1": {}
  }
}
```

For agent isolation, add restrictions:

```json
{
  "name": "Sandboxed Agent",
  "image": "mcr.microsoft.com/devcontainers/base:ubuntu",
  "runArgs": [
    "--network=none",
    "--memory=4g",
    "--cpus=2"
  ],
  "mounts": [
    "source=${localWorkspaceFolder},target=/workspace,type=bind"
  ]
}
```

This provides:

- No network access (`--network=none`)
- Memory limit of 4GB
- CPU limit of 2 cores
- Only project directory mounted

## Integration with Agent Runtimes

Claude Code and similar agents work inside devcontainers without modification:

```bash
# Start devcontainer
devcontainer up --workspace-folder .

# Run agent inside
devcontainer exec --workspace-folder . claude
```

The agent sees `/workspace` as its filesystem root, with no visibility into host directories.

## Limitations

Devcontainers aren't production sandboxes:

| Limitation | Impact |
|------------|--------|
| **Docker required** | Desktop overhead, licensing considerations |
| **Shared kernel** | Container escapes are documented vulnerabilities |
| **Networking complexity** | Allowing specific hosts requires extra configuration |
| **Startup time** | Initial container build can be slow |

For development with trusted codebases, these tradeoffs are acceptable. For untrusted code at scale, stronger isolation is needed.

## When Devcontainers Fit

**Good fit**:

- Local development with AI agents
- Team environments needing reproducibility
- Projects already using devcontainers
- Trusted internal codebases

**Poor fit**:

- Running AI-generated code from unknown sources
- Multi-tenant platforms
- Environments requiring kernel-level isolation
- Compliance regimes demanding VM separation

## External Resources

- [Run AI Agents Inside DevContainer](https://codewithandrea.com/articles/run-ai-agents-inside-devcontainer/)
- [Dev Containers Protect Your Machine from AI Agents](https://zenvanriel.nl/ai-engineer-blog/dev-containers-ai-agent-security/)
- [VS Code Dev Containers](https://code.visualstudio.com/docs/devcontainers/containers)
- [Dev Container Specification](https://containers.dev/)
