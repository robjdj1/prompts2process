# Agent Runtimes

## What is an Agent Runtime?

An **agent runtime** is the execution environment that powers AI coding agents. It provides the infrastructure for:

- **File system access** - Reading, writing, and navigating project files
- **Shell execution** - Running commands, build tools, and scripts
- **Tool use** - Integrating with external services and APIs
- **Context management** - Tracking conversation history and project state
- **Safety controls** - Sandboxing and permission management

This workshop focuses on two primary agent runtimes: **[Claude Code](claude-code.md)** (Anthropic's official CLI) and **[Opencode](opencode.md)** (open source alternative).

## Feature Comparison

| Feature | Claude Code | Opencode | Cursor | Cline | Copilot |
|---------|-------------|----------|--------|-------|---------|
| **Rules** | [✓](https://code.claude.com/docs/en/memory) | [✓](https://opencode.ai/docs/rules/) | [✓](https://docs.cursor.com/context/rules) | [✓](https://docs.cline.bot/features/cline-rules) | [✓](https://docs.github.com/copilot/customizing-copilot/adding-custom-instructions-for-github-copilot) |
| **Subagents** | [✓](https://code.claude.com/docs/en/sub-agents) | [✓](https://opencode.ai/docs/agents/) | [✓](https://cursor.com/docs/agent/subagents) | ✗ | ✗ |
| **Skills** | [✓](https://code.claude.com/docs/en/skills) | [✓](https://opencode.ai/docs/skills/) | [✓](https://cursor.com/docs/context/skills) | [✓](https://docs.cline.bot/features/skills) | [✓](https://code.visualstudio.com/docs/copilot/customization/agent-skills) |
| **Slash Commands** | [✓](https://code.claude.com/docs/en/slash-commands) | [✓](https://opencode.ai/docs/commands/) | [✓](https://cursor.com/docs/context/commands) | [✓](https://docs.cline.bot/features/slash-commands) | [✓](https://docs.github.com/en/copilot/reference/cheat-sheet) |
| **MCP** | [✓](https://code.claude.com/docs/en/mcp) | [✓](https://opencode.ai/docs/mcp-servers/) | [✓](https://cursor.com/docs/context/mcp) | [✓](https://docs.cline.bot/mcp/mcp-overview) | [✓](https://code.visualstudio.com/docs/copilot/customization/mcp-servers) |
| **Hooks/Plugins** | [✓](https://code.claude.com/docs/en/hooks) | [✓](https://opencode.ai/docs/plugins/) | [✓](https://cursor.com/docs/agent/hooks)* | [✓](https://docs.cline.bot/features/hooks) | [✓](https://docs.github.com/en/copilot/building-copilot-extensions/about-building-copilot-extensions) |

*Cursor hooks are documented but currently nonfunctional due to several critical bugs.

---

## Claude Code

<div class="grid cards" markdown>

-   :material-code-braces:{ .lg .middle } **Anthropic's Official CLI**

    ---

    Tightly integrated with Claude models, featuring skills, hooks, MCP support, and IDE extensions.

    [:octicons-arrow-right-24: Claude Code Deep Dive](claude-code.md)

</div>

### Quick Start

```bash
npm install -g @anthropic-ai/claude-code
claude
```

### Key Features

- **Skills System** - Reusable prompt templates via slash commands
- **Hooks** - Lifecycle events for automation (PreToolUse, PostToolUse)
- **MCP Integration** - Extend with external tools and data sources
- **Subagents** - Specialized agents for exploration, planning, building
- **IDE Extensions** - VS Code and JetBrains plugins

### Links

| Resource | Link |
|----------|------|
| Documentation | [docs.anthropic.com/en/docs/claude-code](https://docs.anthropic.com/en/docs/claude-code) |
| Community Templates | [aitmpl.com](https://aitmpl.com) |

---

## Opencode

<div class="grid cards" markdown>

-   :material-open-source-initiative:{ .lg .middle } **100% Open Source**

    ---

    Provider-agnostic coding agent with TUI focus, built-in LSP, and client/server architecture.

    [:octicons-arrow-right-24: Opencode Deep Dive](opencode.md)

</div>

### Quick Start

```bash
curl -fsSL https://opencode.ai/install | bash
opencode
```

### Key Features

- **Provider Agnostic** - Claude, OpenAI, Google, Groq, Ollama, local models
- **Built-in LSP** - Language server support without MCP setup
- **TUI Focus** - Vim-style keybindings, terminal-first design
- **Custom Agents** - Define specialized agents with different tool access
- **Client/Server** - Flexible architecture for remote execution

### Links

| Resource | Link |
|----------|------|
| Website | [opencode.ai](https://opencode.ai) |
| Documentation | [opencode.ai/docs](https://opencode.ai/docs) |
| GitHub | [github.com/sst/opencode](https://github.com/sst/opencode) |

---

## Choosing Between Them

### Choose Claude Code if:

- You're using Claude models exclusively
- You want official Anthropic support
- You prefer IDE integration (VS Code, JetBrains)
- You need the skills/hooks ecosystem
- Enterprise requirements with Anthropic support

### Choose Opencode if:

- You need 100% open source
- You want provider flexibility (switch between Claude, GPT, local models)
- You prefer terminal/TUI workflows
- You want built-in LSP support without MCP setup
- You want to customize or contribute to the codebase

### Use Both

Many developers use both runtimes depending on the task:

- **Claude Code** for complex, long-running sessions with Claude's best models
- **Opencode** for quick tasks, experimentation, or when using different providers

The skills and configurations you develop are often portable between the two with minor adjustments.

---

## Next Steps

<div class="grid cards" markdown>

-   [:octicons-arrow-right-24: Claude Code In-Depth](claude-code.md)

    Configuration, skills, hooks, MCP integration, and best practices

-   [:octicons-arrow-right-24: Opencode In-Depth](opencode.md)

    Provider setup, agents, LSP integration, and TUI workflows

</div>
