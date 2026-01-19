# Lifecycle Management

Worktree lifecycle can be as simple or structured as your workflow requires.

## Basic Lifecycle

The minimal pattern:

```
CREATE → USE → CLEANUP
```

Create a worktree, do the work, remove it when done. No tracking, no gates - just isolation.

## Safety Verification

Adding checkpoints prevents common problems:

**Pre-work baseline**: Run tests before making changes. This distinguishes pre-existing failures from problems you introduce.

**Pre-commit review**: Show the diff to the user before committing. Prevents accidental commits of unintended changes.

**Pre-merge confirmation**: Ask before merging to main. The user stays in control of what lands.

These gates are about user consent, not bureaucracy.

## User Approval Gates

Agents operating in worktrees should not make permanent changes without user consent:

1. Implementation complete
2. Show diff summary and proposed commit message
3. User decides: approve, review more, or modify
4. Only commit after explicit approval

This pattern applies to merges too. The agent proposes, the user approves.

## Structured Workflows

For teams needing more rigor, lifecycle can be formalized:

- **Phase tracking**: Know whether a worktree is being set up, actively developed, or ready for review
- **Edit guards**: Only allow file modifications during active development phases
- **Validation gates**: Require tests to pass before requesting review
- **Audit trails**: Record timestamps and state transitions

The right level of structure depends on context. Personal projects need less ceremony than enterprise compliance environments.

## Choosing Complexity

| Need | Approach |
|------|----------|
| Personal projects | Basic lifecycle |
| Team development | Add safety verification |
| Compliance requirements | Add audit trails |
| Multi-service projects | Add service coordination |

Start simple. Add formality when problems justify the overhead.
