# Specifications Directory

This directory contains all specifications for the Raccoon Rocket Lab application, organized into two subdirectories:

- **requirements/** - Baseline requirements documenting existing, stable functionality
- **features/** - Feature specifications for planned or in-progress functionality

## Requirements vs Features

| Subdirectory | Purpose | Status | Example |
|--------------|---------|--------|---------|
| `requirements/` | What **exists** | Stable, implemented | core.md |
| `features/` | What **should be built** | Planned, in-progress | mission-control.md |

## Creating Requirements (Retrofit Mode)

Use the `spec-writer` agent to document existing functionality by exploring the running application:

```bash
spec-writer "Document the existing [feature name] functionality by exploring the app at [URL]"
```

The agent will:
1. Explore the application visually using Playwright
2. Document observed behavior as requirements using EARS syntax
3. Generate acceptance criteria describing current behavior
4. Ask questions about unclear behavior

Requirements serve as:
- **Source of truth** for current behavior
- **Regression baseline** for testing
- **Onboarding material** for new contributors
- **Change impact analysis** reference

## Creating Feature Specs (Forward Mode)

Use the `spec-writer` agent to transform user stories into testable specifications:

```bash
spec-writer "Create a spec for: [user story description]"
```

The agent will:
1. Extract requirements from the user story
2. Detect ambiguities and **ask questions** (stops if unclear)
3. Generate requirements using EARS syntax with acceptance criteria
4. Enumerate edge cases
5. Output structured YAML + prose specification

Feature specs serve as:
- **Design documents** before implementation begins
- **Input to test generation** - use for writing tests directly or with isolated-test-writer for strict isolation
- **Collaboration artifacts** - clarify requirements before coding
- **Change proposals** - document what will be built and why

## Spec Lifecycle

```
User Story
    ↓
spec-writer (forward mode) → features/[feature].md
    ↓
Tests (RED phase) - write directly from spec or use isolated-test-writer for strict isolation
    ↓
Implementation (GREEN phase)
    ↓
Feature Complete → Update requirements/ with new baseline
    ↓
Archive or delete features/[feature].md
```

## Spec Status Values

All specs include a `status` field in their YAML frontmatter:

- `questions_pending` - Ambiguities detected, awaiting clarification
- `complete` - Ready for implementation
- `in_progress` - Implementation started
- `implemented` - Feature complete, ready to archive or integrate into requirements

## Requirement ID Hierarchy

Requirements use hierarchical identifiers to prevent numbering conflicts across the repository:

**Format**: `<SCOPE>-<COMPONENT>-REQ-X.Y`

**For Raccoon Rocket Lab**:
- **Scope**: `RLAB` (Raccoon Rocket Lab application)
- **Components**:
  - `CORE`: Core functionality (requirements/core.md) - `RLAB-CORE-REQ-X.Y`
  - `MISSION`: Mission control UI (features/mission-control.md) - `RLAB-MISSION-REQ-X.Y`

**Examples**:
- `RLAB-CORE-REQ-1.1`: Core rocket design configuration requirement
- `RLAB-MISSION-REQ-3.2`: Mission control observation window requirement

Each specification file includes an `identifier` field in its YAML frontmatter that defines the prefix for all requirements in that file.

## EARS Syntax

All requirements follow EARS (Easy Approach to Requirements Syntax) with hierarchical IDs:

- **Ubiquitous**: RLAB-CORE-REQ-1.1: The <system> shall <response>
- **State-driven**: RLAB-CORE-REQ-2.3: While <precondition>, the <system> shall <response>
- **Event-driven**: RLAB-CORE-REQ-3.1: When <trigger>, the <system> shall <response>
- **Unwanted behavior**: RLAB-CORE-REQ-3.6: If <trigger>, then the <system> shall <response>
- **Optional feature**: RLAB-MISSION-REQ-8.1: Where <feature>, the <system> shall <response>

## Archiving Feature Specs

When features are fully implemented and integrated into `requirements/`:
1. Create `archive/` subdirectory if needed
2. Move completed spec to `archive/[year]/`
3. Or delete if fully absorbed into requirements docs
