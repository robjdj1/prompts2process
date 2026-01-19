# Container Isolation

Docker and container technologies provide namespace-based isolation with minimal overhead. Containers share the host kernel but restrict what processes can see and do.

## Docker for Agent Isolation

Containers isolate through Linux kernel features:

| Mechanism | Function |
|-----------|----------|
| **Namespaces** | Separate filesystem, PIDs, network, users |
| **cgroups** | Limit CPU, memory, disk I/O |
| **seccomp** | Filter allowed system calls |
| **Capabilities** | Restrict root privileges |

An agent running in a container sees its own filesystem root, process table, and network stack—isolated from the host and other containers.

## The Shared Kernel Tradeoff

Containers don't run their own kernel:

```
┌────────────────────────────────────────┐
│              Host Kernel                │
├──────────────┬──────────────┬──────────┤
│ Container A  │ Container B  │ Host     │
│ (Agent 1)    │ (Agent 2)    │ Process  │
└──────────────┴──────────────┴──────────┘
```

This means:

- **Fast startup**: No kernel boot, milliseconds to start
- **Low overhead**: No memory duplication for kernel
- **Security boundary**: Kernel exploits can affect all containers on a host

Container escapes exist. They're patched, but the attack surface remains. For trusted development workloads, this risk is acceptable.

## Basic Docker Isolation

Running an agent with minimal exposure:

```bash
docker run --rm -it \
  --network none \
  --memory 4g \
  --cpus 2 \
  --read-only \
  --tmpfs /tmp \
  -v $(pwd):/workspace:rw \
  -w /workspace \
  ubuntu:latest \
  bash
```

This provides:

- No network access
- Memory and CPU limits
- Read-only root filesystem
- Only project directory writable

## Docker Sandboxes (Experimental)

Docker's purpose-built isolation for AI agents extends the container model:

```bash
# Create isolated workspace
docker sandbox run myagent

# Agent operates in isolated environment
# Changes mirror back to host directory
```

Key features:

- **Automatic mirroring**: Local directory synced into sandbox
- **Agent integration**: Native support for Claude Code, Gemini CLI
- **Simplified setup**: No manual volume mounts or network configuration

This represents Docker's recognition that agents need isolation patterns different from traditional containers.

## Security Hardening

Beyond basic resource limits, containers can be hardened:

### Seccomp Profiles

Restrict system calls to a safe subset:

```json
{
  "defaultAction": "SCMP_ACT_ERRNO",
  "syscalls": [
    {
      "names": ["read", "write", "open", "close", "stat", "fstat"],
      "action": "SCMP_ACT_ALLOW"
    }
  ]
}
```

### AppArmor/SELinux

Mandatory access control beyond discretionary permissions:

```bash
docker run --security-opt apparmor=docker-default ...
```

### No New Privileges

Prevent privilege escalation:

```bash
docker run --security-opt no-new-privileges ...
```

## When Containers Suffice

| Scenario | Container Appropriate? |
|----------|------------------------|
| Local development with trusted code | Yes |
| CI/CD with controlled inputs | Yes |
| Internal tools, known codebase | Yes |

The deciding factor: can you accept the (small but nonzero) risk of container escape? For developer machines running trusted code, this is typically acceptable.

## External Resources

- [Docker Sandboxes](https://docs.docker.com/ai/sandboxes/)
- [Docker Sandboxes: A New Approach for Coding Agent Safety](https://www.docker.com/blog/docker-sandboxes-a-new-approach-for-coding-agent-safety/)
- [Configure Claude Code with Docker](https://docs.docker.com/ai/sandboxes/claude-code/)
- [Docker Security Best Practices](https://docs.docker.com/engine/security/)
