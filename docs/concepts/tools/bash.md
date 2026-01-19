# Bash

Executes shell commands in a persistent session.

## Runtime Comparison

| Aspect | Claude Code | Opencode |
|--------|-------------|----------|
| Tool name | `Bash` | `bash` |
| Shell | Persistent bash session | Persistent bash session |
| Timeout | Default 2 min, max 10 min | Configurable |
| Background execution | `run_in_background` parameter | Not supported |
| Working directory | Maintained across calls | Maintained across calls |

## Philosophy

From [Anthropic's Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices):

> "Claude has access to your shell environment, where you can build up sets of convenience scripts and functions for it just like you would for yourself."

Bash is the primary tool layer. The agent inherits your complete shell environment—custom functions, aliases, and all standard CLI tools (git, npm, docker, etc.) work naturally.

However, prefer specialized tools for file operations:

| Task | Use Instead of Bash |
|------|---------------------|
| Reading files | [Read](read.md) |
| Writing files | [Write](write.md) |
| Editing files | [Edit](edit.md) |
| Searching code | [Grep](grep.md) |
| Finding files | [Glob](glob.md) |

## Learn More

- [Claude Code CLI Reference](https://code.claude.com/docs/en/cli-reference)
- [Opencode Tools Documentation](https://opencode.ai/docs/tools/)
- [Claude Code Best Practices](https://www.anthropic.com/engineering/claude-code-best-practices)
