# Edit

Performs targeted modifications to existing files using string replacement.

## Runtime Comparison

| Aspect | Claude Code | Opencode |
|--------|-------------|----------|
| Tool name | `Edit` | `edit` |
| Mechanism | String replacement | String replacement |
| Multi-edit | No (one replacement per call) | No (one replacement per call) |
| Pre-read requirement | Yes | Yes |
| Replace all | `replace_all` parameter | No |

## Philosophy

Edit enables surgical changes without rewriting entire files. The `old_string` must be unique in the file—include surrounding context to ensure uniqueness.

Opencode also provides a `patch` tool for multi-location edits in one operation.

Prefer Edit over `sed`/`awk` in Bash for better safety and atomicity.

## Learn More

- [Claude Code CLI Reference](https://code.claude.com/docs/en/cli-reference)
- [Opencode Tools Documentation](https://opencode.ai/docs/tools/)
