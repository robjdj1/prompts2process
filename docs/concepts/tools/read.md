# Read

Retrieves file contents from the filesystem.

## Runtime Comparison

| Aspect | Claude Code | Opencode |
|--------|-------------|----------|
| Tool name | `Read` | `read` |
| Path parameter | `file_path` (absolute) | `file_path` (relative or absolute) |
| Line limits | `offset`, `limit` for pagination | `offset`, `limit` for pagination |
| Binary files | Images rendered visually | Returns error |
| PDF support | Yes | No |
| Jupyter support | Yes (.ipynb) | No |

## Philosophy

Read is the foundation for safe file modifications. Both runtimes require reading a file before editing it, ensuring the agent has current contents and can make accurate changes.

Prefer Read over `cat`/`head`/`tail` in Bash for better error handling and context management.

## Learn More

- [Claude Code CLI Reference](https://code.claude.com/docs/en/cli-reference)
- [Opencode Tools Documentation](https://opencode.ai/docs/tools/)
