# Specification Directory

This directory contains behavioral specifications for the Prompts to Process workshop repository. Specifications follow the EARS (Easy Approach to Requirements Syntax) notation for clarity and testability.

## Directory Structure

```
specs/
├── README.md                    # This file
├── requirements/                # Core functional requirements (baseline)
│   └── webapp-lifecycle.md      # Webapp process management
└── features/                    # Enhancement features (build on requirements)
    └── devcontainer-testing.md  # Devcontainer test infrastructure
```

## Hierarchy Relationship

### Requirements (Baseline)

The `requirements/` directory contains **core functional specifications** that define baseline system behavior. These are fundamental capabilities that the system must provide.

- **webapp-lifecycle.md**: Defines the core webapp process management functionality
  - `make web` - Start webapp in foreground mode
  - `make web-background` - Start webapp in background mode
  - `make web-down` - Stop all webapp processes
  - Process group management for clean termination
  - Implementation-agnostic process discovery

### Features (Enhancements)

The `features/` directory contains **enhancement specifications** that build upon core requirements. These define testing infrastructure, integration validation, or advanced capabilities.

- **devcontainer-testing.md**: Defines the testing infrastructure that validates devcontainer profiles
  - Depends on: `requirements/webapp-lifecycle.md`
  - Validates that webapp lifecycle works correctly in devcontainer profiles
  - Provides `make devcontainer-test` targets for profile validation
  - Ensures workshop attendees can successfully run the webapp in any devcontainer

## EARS Notation

All specifications use EARS (Easy Approach to Requirements Syntax) for consistency:

### Requirement ID Format

Requirements use hierarchical identifiers to prevent numbering conflicts across files:

```
<SCOPE>-<COMPONENT>-REQ-X.Y: [When/While/If] <trigger condition>, the system shall <expected behavior>.
```

**Identifier Structure**:
- **SCOPE**: Top-level category (`REPO` for repository infrastructure, `RLAB` for Raccoon Rocket Lab app)
- **COMPONENT**: Functional area within the scope
- **REQ-X.Y**: Numbered requirement within the specification

**Examples**:
- `REPO-WEBAPP-REQ-1.1`: Repository webapp lifecycle requirement
- `REPO-DEVCON-REQ-2.3`: Repository devcontainer testing requirement

### Acceptance Criteria Format

```
- **Given** <precondition>
  **When** <action>
  **Then** <expected outcome>
  **And** <additional outcome>
```

### EARS Patterns

| Pattern | Usage | Example |
|---------|-------|---------|
| **When** | Event-driven behavior | When the user presses Ctrl+C, the system shall... |
| **While** | Continuous condition | While the webapp is running, the system shall... |
| **If** | State-based condition | If no webapp is running, the system shall... |
| **Where** | Boundary condition | Where the log file exceeds 1GB, the system shall... |

## Specification Dependencies

Feature specifications reference their dependent requirements:

```
devcontainer-testing.md
  └── depends on: webapp-lifecycle.md
```

When a feature depends on a requirement, the feature specification:
1. References the requirement specification by relative path
2. Validates that the requirement works in the feature's context
3. Does not redefine the requirement's behavior

## Writing New Specifications

### For Core Requirements (requirements/)

1. Identify baseline system behavior
2. Define actors and their roles
3. Choose an appropriate identifier (`REPO-<COMPONENT>` for repository infrastructure)
4. Write requirements in EARS notation using hierarchical IDs (`<identifier>-REQ-X.Y`)
5. Provide acceptance criteria for each requirement
6. Document edge cases in a table
7. Include implementation notes (non-normative)

### For Enhancement Features (features/)

1. Identify which requirements the feature depends on
2. Reference dependent requirements explicitly (using their full hierarchical IDs)
3. Choose an appropriate identifier (`REPO-<COMPONENT>` for repository features)
4. Define how the feature enhances or validates the requirements
5. Write feature-specific requirements in EARS notation using hierarchical IDs
6. Provide acceptance criteria for feature behavior
7. Document feature-specific edge cases

## Specification Status

Each specification includes a YAML frontmatter with:

```yaml
---
feature: [Feature name]
identifier: <SCOPE>-<COMPONENT>
status: [complete | questions_pending]
questions: [List of questions if incomplete]
---
```

The `identifier` field follows the hierarchical naming pattern to ensure unique requirement IDs across all specification files.

- **complete**: Specification is ready for implementation
- **questions_pending**: Ambiguities exist; questions must be answered before implementation

## Reading Order

For understanding the webapp lifecycle system:

1. Start with `requirements/webapp-lifecycle.md` to understand core functionality
2. Then read `features/devcontainer-testing.md` to understand how it's validated in devcontainers

## Verification

Each specification includes:
- **Edge Cases Table**: Boundary conditions and exceptional scenarios
- **Acceptance Criteria**: Testable Given/When/Then statements
- **Test Verification Matrix**: Maps requirements to verification methods (for test infrastructure specs)

## Notes

- Specifications describe **desired behavior**, not current implementation
- Specifications are **implementation-agnostic** - they define WHAT, not HOW
- Multiple implementations can satisfy the same specification
- Specifications remain valid across refactoring and rewrites
