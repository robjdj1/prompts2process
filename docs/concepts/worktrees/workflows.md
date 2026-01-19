# Workflow Patterns

Worktrees enable several patterns that address different agent development scenarios.

## Single-Task Isolation

One worktree for one feature or bug fix. The agent works in isolation, then merges back.

```
main/               ← Untouched
.worktrees/
└── auth-feature/   ← Isolated development
```

**When it helps**: Non-trivial changes, work that might be interrupted, experimental modifications.

**When it's overkill**: Single-file fixes, quick documentation updates.

## Parallel Agents

Multiple agents working simultaneously, each in their own worktree.

```
.worktrees/
├── agent-1-auth/      ← Agent 1
├── agent-2-dashboard/ ← Agent 2
└── agent-3-bugfix/    ← Agent 3
```

Each agent has:

- Dedicated workspace with no file conflicts
- Independent dependency installations
- Isolated running processes

Work proceeds without coordination overhead. The constraint: worktrees must be on different branches.

## PR Review Pattern

A dedicated worktree for reviewing changes without disrupting active work.

```
main/                 ← Your active development
.worktrees/
├── current-feature/  ← Your current task
└── pr-review-123/    ← Reviewing someone's PR
```

Run tests, explore changes with full IDE support, then return to your work without losing state.

## When Worktrees Help vs Don't

| Scenario | Worktree? |
|----------|-----------|
| Multi-file feature | Yes |
| Quick typo fix | No |
| Parallel agent work | Yes |
| Experimental refactoring | Yes |
| Documentation update | Usually no |
| Reviewing a PR during active work | Yes |

The key question: would losing current state be disruptive? If yes, use a worktree.

## The Overlap Problem

Parallel worktrees work best when agents touch different files. When features overlap, merge conflicts become likely.

**Strategies**:

- Assign non-overlapping features to parallel agents
- Serialize work touching the same files
- Merge frequently to reduce conflict scope

Worktrees provide file-level isolation, not semantic coordination.
