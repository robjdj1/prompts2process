# Grep

Searches file contents using regular expressions. Built on [ripgrep](https://github.com/BurntSushi/ripgrep) (rg), a line-oriented search tool written in Rust. Ripgrep is the engine of choice because it:

- Recursively searches directories by default
- Respects `.gitignore` rules automatically
- Uses parallelism for speed on multi-core systems
- Handles large codebases efficiently

## Runtime Comparison

| Aspect | Claude Code | Opencode |
|--------|-------------|----------|
| Tool name | `Grep` | `grep` |
| Engine | ripgrep | ripgrep |
| Regex syntax | Full regex support | Full regex support |
| Case insensitive | `-i` parameter | `ignoreCase` option |
| Context lines | `-A`, `-B`, `-C` parameters | Supported |
| File filtering | `glob` or `type` parameters | `include` parameter |

## Philosophy

Grep provides fast, accurate pattern matching across codebases of any size. Use it to find function definitions, locate strings, or understand API usage patterns.

Combine with [Glob](glob.md) for targeted searches: first find relevant files by name, then search within them.

Prefer Grep over `grep` or `rg` in Bash for consistent behavior across runtimes.

## Learn More

- [Claude Code CLI Reference](https://code.claude.com/docs/en/cli-reference)
- [Opencode Tools Documentation](https://opencode.ai/docs/tools/)
- [ripgrep Documentation](https://github.com/BurntSushi/ripgrep)
