# Agent Tools

Agent tools let AI coding agents interact with your development environment: reading files, running commands, searching code, and connecting to external services.

Tool categories:

- **Built-in tools**: Read, Write, Edit, Bash, Grep, Glob
- **Shell tools** through bash (git, npm, docker, curl)
- **[MCP tools](mcp.md)** for external services requiring structure or authentication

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

- `list` - directory contents
- `lsp` - language server integration (hover, go-to-definition)
- `patch` - edit multiple locations at once
- `skill` - run registered skills
- `todoread` / `todowrite` - task tracking
- `webfetch` - fetch URLs
- `question` - prompt the user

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
| External APIs | [MCP](mcp.md) | Only when auth/state needed |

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
| API calls (no auth) | [`Bash`](bash.md) with curl | [MCP](mcp.md) |
| Database queries | [MCP](mcp.md) | [`Bash`](bash.md) with psql/mysql |
| JIRA/Linear tickets | [MCP](mcp.md) | — |

## Best Practices

Start with Bash. Move to built-in tools when you need better error handling, and [MCP](mcp.md) only when you need the constraints it provides.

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

- [Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices)
- [Claude Code CLI Reference](https://code.claude.com/docs/en/cli-reference)
- [Opencode Tools Documentation](https://opencode.ai/docs/tools/)
