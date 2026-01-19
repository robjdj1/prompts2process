# Agent Skills

Skills are reusable instruction packages that extend an agent's capabilities without permanently consuming context. They represent a solution to a fundamental tension in agent design: agents need access to detailed domain knowledge, but context windows have finite capacity.

## The Context Window Problem

An agent with access to fifty specialized workflows faces a choice:

1. **Load everything upfront**: Consume most of the context window before the user asks anything
2. **Load nothing**: Require the user to explicitly request capabilities, losing the benefit of agent autonomy
3. **Load selectively**: Reveal information based on demonstrated need

Skills implement the third approach through progressive disclosure.

## Progressive Disclosure

Progressive disclosure is an information architecture pattern where content is revealed in layers based on need. In skills, this manifests as three distinct levels:

```
Level 1: Metadata (~100 tokens)
    ↓ Agent decides relevance
Level 2: Main Instructions (~3-5K tokens)
    ↓ Task requires specialization
Level 3: Supporting Resources (unlimited)
```

At system startup, only skill metadata loads - a name and description for each skill. When the agent determines a skill is relevant to the current task, it reads the main instructions. If those instructions reference specialized documentation or scripts, the agent loads them on demand.

This creates an economic model where:

- **Base cost is constant**: Regardless of how many skills exist, the startup cost scales with metadata only
- **Active cost is proportional to need**: Complex tasks load more resources, simple tasks stay lean
- **Maximum capability is unbounded**: The filesystem acts as an extension of context

## Skills vs Commands

Both skills and commands package instructions, but they differ in invocation:

| Aspect | Skills | Commands |
|--------|--------|----------|
| Invocation | Agent-initiated based on context | User-initiated via slash syntax |
| Discovery | Agent scans metadata automatically | User must know command exists |
| Timing | Loaded when agent deems relevant | Loaded when user requests |

A skill activates when the agent recognizes its description matches the current task. A command activates when the user types `/command-name`. The same underlying instruction package can serve both purposes.

## The Filesystem as Extended Context

Traditional approaches treat the context window as the boundary of agent knowledge. Skills treat it as a working memory backed by persistent storage.

When an agent encounters a task requiring specialized knowledge:

1. It recognizes the need from skill metadata (already in context)
2. It reads the relevant SKILL.md from the filesystem
3. If deeper detail is needed, it reads supporting files
4. If code execution is needed, it runs scripts and receives only the output

The filesystem becomes navigable documentation. The agent moves through it like a developer moves through a codebase - starting with an index, drilling into relevant sections, executing tools as needed.

## Information Flow

```
┌─────────────────────────────────────┐
│         User Query                   │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  System Prompt + Skill Metadata      │
│  (Always loaded, ~100 tokens/skill)  │
└──────────────┬──────────────────────┘
               ↓
        Agent evaluates relevance
               ↓
┌─────────────────────────────────────┐
│  Load SKILL.md                       │
│  (On-demand, ~3-5K tokens)           │
└──────────────┬──────────────────────┘
               ↓
        Task needs specialization?
               ↓
┌─────────────────────────────────────┐
│  Load Supporting Files / Run Scripts │
│  (On-demand, variable size)          │
└─────────────────────────────────────┘
```

## Why This Matters

Without progressive disclosure, skill systems face scaling limits. Ten skills might fit comfortably in context; fifty would crowd out the actual task. With progressive disclosure, the number of available skills becomes a metadata indexing problem rather than a context capacity problem.

This enables:

- **Specialization without bloat**: Deep expertise available without constant overhead
- **Autonomous capability selection**: Agent chooses relevant skills without user direction
- **Composable knowledge**: Skills can reference other skills or shared resources
- **Maintainable organization**: Each skill is a self-contained unit

## Further Reading

- [Skill Anatomy](anatomy.md) - The three-layer structure in detail
- [Design Principles](design-principles.md) - Patterns for effective skills

## External Resources

- [Claude Code Custom Slash Commands](https://docs.anthropic.com/en/docs/claude-code/slash-commands) - Official documentation on command/skill systems
