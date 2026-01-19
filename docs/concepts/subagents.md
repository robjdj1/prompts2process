# Subagents

## What Are Subagents?

Subagents are spawned child agents with isolated context windows that operate autonomously and return only relevant results to the parent agent.

Key characteristics:

- **Context isolation** - Each subagent has its own context window (~200k tokens)
- **Autonomous operation** - Subagents work independently without parent supervision
- **Result summarization** - Only final results return to the parent, preserving main context
- **Parallel processing** - Multiple subagents can run simultaneously
- **NOT alternate profiles/modes** - Subagents are truly separate execution contexts

## Why Use Subagents?

Subagents are a core **context engineering** technique that help you:

- **Preserve main context** - Offload exploratory work to avoid filling your primary context window
- **Parallel execution** - Run independent tasks simultaneously for faster completion
- **Specialized focus** - Each subagent can focus on one task without distraction
- **Scalable orchestration** - Chain subagents together for complex multi-step workflows

## Common Subagent Patterns

### Explore Agent

- **Purpose**: Fast codebase exploration and search
- **Tools**: Read, Glob, Grep, WebFetch (read-only)
- **Use case**: Finding files, understanding code structure, searching for patterns

```
Use an explore agent to find all authentication-related files
```

### Plan Agent

- **Purpose**: Design implementation approaches
- **Tools**: Read, Glob, Grep (read-only)
- **Use case**: Gathering context before implementation, architectural decisions

```
Use a plan agent to design how to add dark mode support
```

### Build Agent

- **Purpose**: Implement specific files from detailed specifications
- **Tools**: Write, Read, Edit, Bash
- **Use case**: Parallel file implementation from specs

```
Use build agents to implement these 3 components in parallel
```

### Research Agent

- **Purpose**: Investigate questions and gather information
- **Tools**: Read, Glob, Grep, WebFetch
- **Use case**: Deep dives, documentation review, understanding unfamiliar code

```
Research how error handling works in this codebase
```

## Runtime Support

| Runtime | Subagent Support | Documentation |
|---------|-----------------|---------------|
| Claude Code | ✓ | [docs](https://code.claude.com/docs/en/sub-agents) |
| Opencode | ✓ | [docs](https://opencode.ai/docs/agents/) |
| Cursor | ✓ | [docs](https://cursor.com/docs/agent/subagents) |
| Cline | ✗ | — |
| Copilot | ✗ | — |

See the full [feature comparison](runtimes/index.md#feature-comparison) for more details.

## Best Practices

- **Use subagents early** - Spawn exploration agents at the start of conversations to gather context efficiently
- **Don't nest subagents** - Most runtimes prevent or discourage nested subagent spawning
- **Return concise results** - Configure subagents to summarize findings rather than dumping raw data
- **Use file-based communication** - For complex workflows, have subagents write intermediate results to files

## Learn More

- [Claude Code Subagents](https://code.claude.com/docs/en/sub-agents)
- [Opencode Agents](https://opencode.ai/docs/agents/)
- [Cursor Subagents](https://cursor.com/docs/agent/subagents)
