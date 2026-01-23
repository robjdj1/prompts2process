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

From [Anthropic's best practices](https://www.anthropic.com/engineering/claude-code-best-practices): the agent has access to your shell environment. You can build convenience scripts and functions for it just like you would for yourself.

Bash is the primary tool layer. The agent inherits your complete shell environment: custom functions, aliases, and standard CLI tools (git, npm, docker) work natively.

Prefer specialized tools for file operations:

| Instead of... | Use |
|---------------|-----|
| `cat file.txt` | [Read](read.md) |
| `echo "..." > file` | [Write](write.md) |
| `sed -i 's/.../.../'` | [Edit](edit.md) |
| `grep -r "pattern"` | [Grep](grep.md) |
| `find . -name "*.ts"` | [Glob](glob.md) |
