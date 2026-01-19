# Agent Tools

## What Are Agent Tools?

Agent tools are capabilities that allow AI coding agents to interact with your development environment. They enable agents to read and modify files, execute commands, search codebases, and integrate with external services.

Tool categories:

- **Built-in tools** - Core file and shell operations provided by the agent runtime
- **Shell tools** - Standard CLI utilities accessible through bash execution
- **MCP tools** - External service integrations via Model Context Protocol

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

From [Anthropic's Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices):

> "Claude has access to your shell environment, where you can build up sets of convenience scripts and functions for it just like you would for yourself."

Key principles:

- **Bash is the primary tool layer** - Claude inherits your complete shell environment
- **Document custom tools** - Add bash functions and scripts to `CLAUDE.md` so the agent knows about them
- **Standard CLI first** - Use `gh`, `git`, `npm`, `docker` etc. over MCP equivalents
- **Unix philosophy** - Compose small tools rather than building complex integrations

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

Then document them in your `CLAUDE.md`:

```markdown
## Available Commands

- `project-test` - Run tests with coverage
- `project-lint` - Lint and auto-fix issues
```

## MCP: The Extension Point

[Model Context Protocol](https://modelcontextprotocol.io/) (MCP) provides a standardized way for agents to connect to external services.

### What MCP is For

- **External services** - JIRA, Linear, Sentry, PagerDuty
- **Databases** - PostgreSQL, MySQL, MongoDB
- **Communication** - Slack, Discord, email
- **Cloud APIs** - AWS, GCP, Azure services
- **Authentication-required services** - Anything needing credentials

### What MCP is NOT For

- **File operations** - Use built-in tools
- **Shell commands** - Use Bash
- **Git operations** - Use Bash with git CLI
- **Local development tasks** - Bash handles these natively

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

- **Start simple** - Bash → built-in tools → MCP (escalate only when needed)
- **Minimize MCP servers** - Each server adds context overhead
- **Leverage Unix philosophy** - Compose small tools rather than building complex ones
- **Document your tools** - Add custom scripts to CLAUDE.md or project docs
- **Restrict subagent tools** - Give child agents minimal tool access for their task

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
