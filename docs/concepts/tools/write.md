# Write

Creates new files or completely replaces existing file contents.

## Runtime Comparison

| Aspect | Claude Code | Opencode |
|--------|-------------|----------|
| Tool name | `Write` | `write` |
| Path parameter | `file_path` (absolute) | `file_path` (relative or absolute) |
| Overwrites existing | Yes | Yes |
| Creates directories | No (parent must exist) | Yes (creates parent directories) |
| Pre-read requirement | Yes (for existing files) | No |

## Philosophy

Write provides transactional safety—files are written atomically without partial updates. Use Write for new files and complete replacements; use [Edit](edit.md) for targeted modifications.

Prefer Write over Bash with echo/cat redirects for better error handling.

## Learn More

- [Claude Code CLI Reference](https://code.claude.com/docs/en/cli-reference)
- [Opencode Tools Documentation](https://opencode.ai/docs/tools/)
