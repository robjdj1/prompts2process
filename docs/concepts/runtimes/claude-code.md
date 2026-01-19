# Claude Code

Claude Code is Anthropic's official agentic coding assistant. It runs in your terminal with deep access to your development environment—reading files, executing commands, and making changes autonomously.

## At a Glance

| Attribute | Value |
|-----------|-------|
| **Developer** | Anthropic |
| **License** | Proprietary |
| **Model Support** | Claude models only |
| **Interface** | CLI, VS Code, JetBrains |

## Philosophy

Claude Code is designed around **trust and safety**. Rather than running unchecked, it uses a permission system that lets you control what actions Claude can take. You grant permissions incrementally—allowing specific commands, file paths, or tool categories—building trust over time.

The **CLAUDE.md** convention provides persistent project context. Instead of re-explaining your codebase every session, you write instructions once and Claude reads them automatically. This creates continuity across sessions and team members.

## Key Characteristics

**Tight Anthropic integration** — Claude Code is optimized specifically for Claude models. Features like subagents, extended thinking, and context management are tuned for how Claude works best.

**Skills as slash commands** — Reusable prompt templates live as markdown files. Type `/commit` and Claude follows your team's commit conventions. Type `/review-pr` and it applies your code review checklist. Skills make workflows repeatable without copy-pasting prompts.

**Hooks for automation** — Shell commands run at lifecycle events (before/after tool use). Auto-format on file write. Auto-lint on edit. Log commands for audit trails. Hooks integrate Claude into your existing toolchain.

**Hierarchical configuration** — Settings cascade from global to project to local. Teams share project settings via git while individuals keep local overrides private.

## Who It's For

- Teams committed to Claude as their AI provider
- Developers who want official Anthropic support and updates
- Organizations with enterprise/compliance requirements
- Users who prefer IDE integration (VS Code, JetBrains)

## Learn More

| Resource | Link |
|----------|------|
| Official Documentation | [docs.anthropic.com/en/docs/claude-code](https://docs.anthropic.com/en/docs/claude-code) |
| Skills | [docs.anthropic.com/en/docs/claude-code/skills](https://docs.anthropic.com/en/docs/claude-code/skills) |
| Hooks | [docs.anthropic.com/en/docs/claude-code/hooks](https://docs.anthropic.com/en/docs/claude-code/hooks) |
| MCP Integration | [docs.anthropic.com/en/docs/claude-code/mcp](https://docs.anthropic.com/en/docs/claude-code/mcp) |
| Community Templates | [aitmpl.com](https://aitmpl.com) |
