# Sandboxing Techniques

Isolation strategies for autonomous agent execution. When agents write and run code, they need boundaries that contain failures, prevent data exfiltration, and limit the blast radius of mistakes.

## The Agent Trust Problem

Traditional development assumes human judgment at execution time. Agents change this assumption:

- **Arbitrary code execution**: Agents generate and run code with system access
- **Prompt injection**: Malicious inputs can hijack agent behavior
- **Compounding errors**: Even well-intentioned agents make mistakes that cascade
- **Scale of operations**: Permission prompts don't work when agents run thousands of commands

The question isn't whether to sandbox agents, but how deeply to isolate them.

## Isolation Boundaries

Sandboxing restricts agent capabilities across several dimensions:

| Boundary | Controls | Example Restriction |
|----------|----------|---------------------|
| **Filesystem** | What files can the agent read/write? | Only project directory, no home folder |
| **Network** | What hosts can the agent reach? | Localhost only, no external APIs |
| **Process** | What system calls are allowed? | No `execve`, no raw sockets |
| **Resources** | CPU, memory, disk limits | 2 CPU cores, 4GB RAM, 10GB disk |

Effective sandboxing addresses all four. Restricting just filesystem access leaves network exfiltration open.

## Isolation Depth Spectrum

More isolation means more overhead. Choose based on threat model:

| Level | Technique | Isolation | Overhead | Use Case |
|-------|-----------|-----------|----------|----------|
| **None** | Direct execution | None | Zero | Trusted code, personal machines |
| **OS-level** | bubblewrap, seatbelt | Filesystem + network | Minimal | Quick restrictions, known codebase |
| **Container** | Docker, devcontainers | Namespace isolation | Low | Development environments |

Each level up adds a security boundary but increases setup complexity and resource usage.

## Choosing Isolation Depth

**Local development**: Devcontainers balance security and convenience. They integrate with editors, provide reproducible environments, and contain most mistakes without significant overhead.

**Trusted internal tools**: OS-level restrictions may suffice. If the agent only runs against known codebases in controlled environments, lightweight sandboxing reduces friction.

**The decision matrix**:

| Factor | Lower isolation | Higher isolation |
|--------|-----------------|------------------|
| Code source | Known, reviewed | AI-generated, untrusted |
| Environment | Single-tenant, local | Multi-tenant, shared |
| Blast radius | Developer machine | Production systems |

## Topics

- [Devcontainers](devcontainers.md) - IDE-native isolation for development workflows
- [Containers](containers.md) - Docker and namespace-based isolation

## External Resources

- [Claude Code Sandboxing](https://docs.anthropic.com/en/docs/claude-code/security#sandboxing)
- [Anthropic Engineering: Claude Code Sandboxing](https://www.anthropic.com/engineering/claude-code-sandboxing)
