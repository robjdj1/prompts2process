# Git Worktree Workflows

Git worktrees create isolated workspaces that share a single repository, enabling agents to work on multiple tasks simultaneously without file conflicts or context pollution.

## The Isolation Problem

When an agent works on a task, it needs a bounded workspace. Traditional branch switching fails this requirement:

- **Context bleed**: Files modified for one task remain dirty when switching to another
- **Concurrent work blocked**: Only one branch can be active at a time
- **Broken continuity**: Stashing and switching disrupts running processes and dependency state

Worktrees solve this by giving each task its own directory with an independent working tree, while sharing the underlying Git history.

## Worktrees vs Alternatives

| Aspect | Branch Switching | Multiple Clones | Worktrees |
|--------|------------------|-----------------|-----------|
| **Isolation** | None | Full | Full |
| **Disk space** | Minimal | Duplicated | Shared `.git` |
| **Git history** | Shared | Duplicated | Shared |
| **Setup time** | Instant | Slow (full clone) | Fast |
| **Agent parallelism** | No | Yes | Yes |

Branch switching provides no isolation. Multiple clones duplicate everything. Worktrees provide isolation without duplication.

## The Shared `.git` Model

A worktree is a linked working tree pointing to the same `.git` directory:

```
project/
├── .git/                    # Shared repository data
├── .worktrees/              # Worktree container
│   ├── feature-auth/        # Independent working tree
│   └── bugfix-login/        # Another independent tree
└── src/                     # Main working tree
```

Each worktree has its own `HEAD`, staged changes, and can run separate processes. But all share Git objects, remotes, and branches. Changes pushed from one worktree are immediately visible to others.

## Directory Strategies

**Project-local** (`.worktrees/`): Visible, discoverable, requires `.gitignore` entry.

**Global location** (`~/.worktrees/project/`): No `.gitignore` needed, works across repos, less discoverable.

Most agent workflows prefer project-local for simplicity.

## Why Agents Benefit

Worktrees align naturally with how agents work:

- **Bounded context**: Each task gets a clean, isolated environment
- **Parallel execution**: Multiple agents work simultaneously without coordination
- **Interruptibility**: Switch between tasks without losing state
- **Clean baselines**: Start each task from a known-good state

The overhead of creating a worktree pays off whenever isolation prevents confusion or protects the main working tree from experimental changes.

## Topics

- [Workflows](workflows.md) - Parallel agents, single-task isolation, and when worktrees help
- [Lifecycle](lifecycle.md) - From basic create/cleanup to managed development workflows

## External Resources

- [Git Worktree Documentation](https://git-scm.com/docs/git-worktree)
- [Git Worktrees for AI Agents](https://nx.dev/blog/git-worktrees-ai-agents)
