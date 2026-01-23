# Grep

Searches file contents using regular expressions. Built on [ripgrep](https://github.com/BurntSushi/ripgrep), which searches recursively, respects .gitignore, and handles large codebases without choking.

## Runtime Comparison

| Aspect | Claude Code | Opencode |
|--------|-------------|----------|
| Tool name | `Grep` | `grep` |
| Engine | ripgrep | ripgrep |
| Regex syntax | Full regex support | Full regex support |
| Case insensitive | `-i` parameter | `ignoreCase` option |
| Context lines | `-A`, `-B`, `-C` parameters | Supported |
| File filtering | `glob` or `type` parameters | `include` parameter |

Use Grep to find function definitions, locate error messages, or trace how an API is called.

Combine with [Glob](glob.md) for targeted searches: find files by name first, then search within them.

Prefer Grep over `grep` or `rg` in Bash for consistent behavior across runtimes.
