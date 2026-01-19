# Glob

Finds files matching a pattern.

## Runtime Comparison

| Aspect | Claude Code | Opencode |
|--------|-------------|----------|
| Tool name | `Glob` | `glob` |
| Pattern syntax | Standard glob patterns | Standard glob patterns |
| Sort order | By modification time | By path |

## Pattern Syntax

| Pattern | Description |
|---------|-------------|
| `*` | Match any characters (single level) |
| `**` | Match any directories (recursive) |
| `?` | Match single character |
| `[abc]` | Match any character in set |
| `{a,b}` | Match either option |

## Philosophy

Glob provides fast file discovery. Use it to find files by name or extension, discover project structure, or locate configuration files.

Combine with [Grep](grep.md) for targeted searches: Glob finds files by name, Grep searches their contents.

Prefer Glob over `find` or `fd` in Bash for consistent behavior across runtimes.

## Learn More

- [Claude Code CLI Reference](https://code.claude.com/docs/en/cli-reference)
- [Opencode Tools Documentation](https://opencode.ai/docs/tools/)
