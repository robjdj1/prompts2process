# Agent Tools

## What Are Agent Tools?

Agent tools are capabilities that allow AI coding agents to interact with your development environment. They let agents read and modify files, execute commands, search codebases, and integrate with external services.

Tool categories:

- **Built-in tools**: Read, Write, Edit, Bash, Grep, Glob
- **Shell tools** through bash (git, npm, docker, curl)
- **MCP tools** for external services requiring authentication

## Built-in Tools Comparison

Both Claude Code and Opencode provide similar core tools for file operations and shell access:

| Capability | Claude Code | Opencode | Description |
|------------|-------------|----------|-------------|
| Read files | [`Read`](read.md) | `read` | View file contents |
| Write files | [`Write`](write.md) | `write` | Create or overwrite files |
| Edit files | [`Edit`](edit.md) | `edit` | Modify existing files |
| Shell commands | [`Bash`](bash.md) | `bash` | Execute terminal commands |
| Pattern search | [`Grep`](grep.md) | `grep` | Search with regex |
| File discovery | [`Glob`](glob.md) | `glob` | Find files by pattern |

### Additional Opencode Tools

Opencode provides extra built-in tools:

- `list` - List directory contents
- `lsp` - Language server integration
- `patch` - Multi-location edits in one operation
- `skill` - Execute registered skills
- `todoread` / `todowrite` - Task tracking
- `webfetch` - Retrieve web content
- `question` - Ask user for clarification

## Bash-First Philosophy

From [Anthropic's best practices](https://www.anthropic.com/engineering/claude-code-best-practices): the agent has access to your shell environment. You can build convenience scripts and functions for it like you would for yourself.

Bash is the primary tool layer. The agent inherits your shell environment with all your functions and aliases.

For reusable workflows, create [skills](../skills/index.md) that agents can invoke via slash commands. Prefer standard CLI tools (gh, git, npm) over MCP equivalents.

### When to Use Which Tool

| Task | Recommended Tool | Rationale |
|------|------------------|-----------|
| Run commands | [`Bash`](bash.md) | Direct shell access |
| Git operations | [`Bash`](bash.md) | Full git CLI available |
| Install packages | [`Bash`](bash.md) | npm/pip/etc. work natively |
| Create files | [`Write`](write.md) | Transactional safety, prevents partial failures |
| Modify files | [`Edit`](edit.md) | Atomic changes with precise targeting |
| Complex search | [`Grep`](grep.md) + [`Glob`](glob.md) | Purpose-built for pattern matching |
| External APIs | MCP | Only when auth/state needed |

### Custom Bash Tools

You can create shell functions that agents will discover and use:

```bash
# In ~/.bashrc or project .envrc
function project-test() {
    npm run test -- --coverage
}

function project-lint() {
    npm run lint -- --fix
}
```

For complex workflows, wrap these in [skills](../skills/index.md) so agents can invoke them via `/project-test` or `/project-lint`.

## MCP: The Extension Point

[Model Context Protocol](https://modelcontextprotocol.io/) (MCP) provides a standardized way for agents to connect to external services.

**When bash's flexibility becomes a liability, MCP adds structure.**

| Use MCP when you need | Use Bash when you want |
|-----------------------|------------------------|
| Constrained inputs with schema validation<br>Per-user permissions on the same tool<br>Structured audit logs (allowed/denied)<br>User consent before sensitive actions<br>OAuth token management for remote APIs | Full local flexibility<br>Existing shell scripts<br>Pipes and redirects<br>One-off commands<br>Standard CLI tools (git, npm, docker) |

!!! warning "Context overhead"
    MCP servers add to your context window. Each enabled server consumes tokens describing its available tools. Be selective about which servers you enable.

### MCP Decision Tree

```mermaid
flowchart TD
    A[Need to perform a task] --> B{Can Bash do it?}
    B -->|Yes| C[Use Bash]
    B -->|No| D{Is it file I/O?}
    D -->|Yes| E[Use Read/Write/Edit]
    D -->|No| F{Requires external auth?}
    F -->|No| G[Probably use Bash]
    F -->|Yes| H[Consider MCP]
    H --> I{Does MCP server exist?}
    I -->|Yes| J[Use MCP]
    I -->|No| K[Use Bash + API directly]
```

### Configuration Examples

=== "Claude Code"

    ```json
    // ~/.claude.json
    {
      "mcpServers": {
        "postgres": {
          "command": "npx",
          "args": ["-y", "@modelcontextprotocol/server-postgres"],
          "env": {
            "DATABASE_URL": "postgresql://localhost/mydb"
          }
        }
      }
    }
    ```

=== "Opencode"

    ```json
    // opencode.json
    {
      "mcp": {
        "servers": {
          "postgres": {
            "command": "npx",
            "args": ["-y", "@modelcontextprotocol/server-postgres"],
            "env": {
              "DATABASE_URL": "postgresql://localhost/mydb"
            }
          }
        }
      }
    }
    ```

## Tool Selection Guide

| Task Type | First Choice | Fallback |
|-----------|-------------|----------|
| Run tests | [`Bash`](bash.md) | — |
| Format code | [`Bash`](bash.md) | — |
| Search codebase | [`Grep`](grep.md) / [`Glob`](glob.md) | [`Bash`](bash.md) with rg/fd |
| Read file | [`Read`](read.md) | [`Bash`](bash.md) with cat |
| Edit file | [`Edit`](edit.md) | [`Write`](write.md) (full replacement) |
| Create file | [`Write`](write.md) | [`Bash`](bash.md) with cat/echo |
| Git commit | [`Bash`](bash.md) | — |
| API calls (no auth) | [`Bash`](bash.md) with curl | MCP |
| Database queries | MCP | [`Bash`](bash.md) with psql/mysql |
| JIRA/Linear tickets | MCP | — |

## Best Practices

Start with Bash. Move to built-in tools when you need better error handling, and MCP only when you need the constraints it provides.

Keep MCP servers to a minimum since each one consumes context tokens. Wrap reusable workflows in [skills](../skills/index.md). Give subagents only the tools they need.

## Runtime Support

| Runtime | Built-in Tools | MCP Support | Documentation |
|---------|---------------|-------------|---------------|
| Claude Code | ✓ | ✓ | [tools](https://code.claude.com/docs/en/cli-reference) |
| Opencode | ✓ | ✓ | [tools](https://opencode.ai/docs/tools/) |
| Cursor | ✓ | ✓ | [tools](https://cursor.com/docs) |
| Cline | ✓ | ✓ | [tools](https://github.com/cline/cline) |
| Copilot | Limited | ✗ | — |

## Learn More

- [Claude Code MCP Docs](https://code.claude.com/docs/en/mcp)
- [Opencode MCP Docs](https://opencode.ai/docs/mcp/)
- [MCP Specification](https://modelcontextprotocol.io/docs/concepts/architecture)
- [Awesome MCP Servers](https://github.com/punkpeye/awesome-mcp-servers)
- [Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices)
