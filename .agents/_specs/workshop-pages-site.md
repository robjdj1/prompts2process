# Feature: Workshop GitLab Pages Site

## Feature Description
A GitLab Pages-hosted documentation site for the "Prompts to Process: Engineering Agentic Development Environments" workshop at the 2026 AI Symposium in Huntsville, Alabama. The site provides tutorial content, pre-workshop setup instructions, deep dives into agentic development concepts, and follow-up resources. Built with MkDocs Material theme for optimal documentation experience.

## User Story
As a workshop participant
I want to access comprehensive workshop materials through a well-organized website
So that I can prepare before the workshop, follow along during sessions, and continue learning afterward

## Problem Statement
Workshop participants need a centralized, accessible location for all workshop content including setup instructions, concept explanations, hands-on tutorials, and reference materials. Without a dedicated site, content is scattered and difficult to navigate, reducing the workshop's educational impact.

## Solution Statement
Build a GitLab Pages site using MkDocs with Material theme that organizes workshop content into logical sections: Pre-Workshop Setup, Concepts (deep dives), Tutorials (hands-on), Reference (technical specs), and Resources (follow-up reading). The site leverages Material theme's built-in search, navigation, code highlighting, and mermaid diagram support for an optimal learning experience.

## Relevant Files
Use these files to implement the feature:

- `.agents/skills/using-gitlab-pages/SKILL.md` - Reference for GitLab Pages deployment patterns and CI/CD configuration
- `.agents/skills/using-gitlab-pages/examples/02-mkdocs.yml` - Template GitLab CI configuration for MkDocs deployment
- `.agents/skills/using-gitlab-pages/references/09-framework-configs.md` - Framework configuration guidance
- `docker/docker-compose.phoenix.yml` - Phoenix tracing setup to document in Monitoring tutorial (if exists)
- `.agents/commands/*.md` - Examples of skill file formats for Reference section
- `.agents/agents/build-agent.md` - Example subagent to reference in Subagents concept page

### New Files
- `mkdocs.yml` - MkDocs configuration file
- `.gitlab-ci.yml` - GitLab Pages CI/CD pipeline
- `docs/index.md` - Landing page
- `docs/assets/stylesheets/extra.css` - Custom styling
- `docs/setup/` - Pre-workshop setup content (5 files)
- `docs/concepts/` - Concept deep dives (11 files including index)
- `docs/tutorials/` - Step-by-step tutorials (11 files including index)
- `docs/reference/` - Technical reference (6 files including index)
- `docs/resources/` - Follow-up resources (5 files including index)
- `docs/about/` - Workshop and symposium info (3 files)

## Implementation Plan

### Phase 1: Foundation (Scaffold Only)
Set up the MkDocs project structure and GitLab Pages deployment pipeline:
- Create `mkdocs.yml` with Material theme configuration
- Create `.gitlab-ci.yml` for automated Pages deployment
- Set up `docs/` directory structure with empty placeholder files
- Configure theme settings: dark/light mode, navigation tabs, search, code highlighting
- Add basic landing page with workshop overview

### Phase 2: Future Content (Not in initial scope)
Content creation deferred for future implementation:
- Pre-workshop setup section with platform-specific instructions
- Concept deep dives for all 10 workshop topics
- Step-by-step tutorials for each concept
- Reference documentation and resources

## Step by Step Tasks

### Step 1: Create MkDocs Configuration
- Create `mkdocs.yml` with Material theme
- Configure site metadata (name, description, URL, repo info)
- Set up theme palette with light/dark mode toggle
- Enable navigation features: tabs, sections, instant loading, TOC
- Configure markdown extensions: admonitions, code highlighting, mermaid, tabbed content
- Set up plugins: search, tags, git-revision-date

### Step 2: Create GitLab CI Pipeline
- Create `.gitlab-ci.yml` based on existing MkDocs example
- Configure pip caching for faster builds
- Add build-docs job for merge request validation
- Add pages job for production deployment
- (Optional) Add pages-preview for MR preview deployments
- Configure asset compression (gzip/brotli)

### Step 3: Set Up Directory Structure
- Create `docs/` directory with subdirectories: setup, concepts, tutorials, reference, resources, about, assets
- Create `docs/assets/stylesheets/extra.css` for custom styling
- Create `docs/assets/images/` for workshop diagrams
- Add placeholder `.md` files in each section

### Step 4: Create Landing Page
- Write `docs/index.md` with workshop title and tagline
- Add event information (AI Symposium 2026, Huntsville, AL)
- Create workshop overview section
- Add quick navigation cards to main sections
- List learning objectives
- Add prerequisites summary with link to setup guide

### Step 5: Create Pre-Workshop Setup Content
- Write `docs/setup/index.md` - setup overview and checklist
- Write `docs/setup/prerequisites.md` - system requirements by platform
- Write `docs/setup/installation.md` - tool installation (Claude Code, uv, etc.)
- Write `docs/setup/environment.md` - `.agents` directory configuration
- Write `docs/setup/verification.md` - commands to verify setup is complete

### Step 6: Create Concept Deep Dives
- Write `docs/concepts/index.md` - concepts overview
- Write deep dive for each workshop topic:
  - `agent-runtimes.md` - runtime environments
  - `agent-skills.md` - skill system
  - `agent-tools.md` - MCP tools and tool servers
  - `hooks-lifecycle.md` - hooks and lifecycle events
  - `tracing.md` - tracing with Phoenix/OpenTelemetry
  - `subagents.md` - subagent patterns
  - `testing.md` - testing strategies
  - `memory.md` - memory and continual learning
  - `worktrees.md` - git worktree workflows
  - `sandboxing.md` - sandboxing techniques

### Step 7: Create Tutorials
- Write `docs/tutorials/index.md` - tutorial index with learning path
- Write step-by-step tutorials:
  - `01-first-agent.md` - getting started
  - `02-custom-skills.md` - creating skills
  - `03-tool-servers.md` - MCP tool servers
  - `04-hooks.md` - implementing hooks
  - `05-tracing.md` - Phoenix tracing setup
  - `06-subagents.md` - working with subagents
  - `07-testing.md` - testing agents
  - `08-memory.md` - implementing memory
  - `09-worktrees.md` - worktree workflows
  - `10-sandboxing.md` - sandboxing techniques

### Step 8: Create Reference Documentation
- Write `docs/reference/index.md` - reference overview
- Write `docs/reference/configuration.md` - configuration options
- Write `docs/reference/cli-commands.md` - CLI reference
- Write `docs/reference/skill-format.md` - skill file specification
- Write `docs/reference/hook-events.md` - hook event reference
- Write `docs/reference/troubleshooting.md` - common issues

### Step 9: Create Resources Section
- Write `docs/resources/index.md` - resources overview
- Write `docs/resources/reading-list.md` - follow-up reading
- Write `docs/resources/tools.md` - tool ecosystem
- Write `docs/resources/community.md` - communities and forums
- Write `docs/resources/examples.md` - additional examples

### Step 10: Create About Section
- Write `docs/about/symposium.md` - AI Symposium 2026 info
- Write `docs/about/speakers.md` - presenter information
- Write `docs/about/license.md` - content license

### Step 11: Add Mermaid Diagrams
- Create agent architecture diagram for runtimes page
- Create skill loading flow diagram
- Create tool server communication diagram
- Create hook lifecycle diagram
- Create tracing pipeline diagram
- Create subagent orchestration diagram

### Step 12: Test and Validate
- Run `mkdocs serve` locally to preview site
- Verify all navigation links work
- Test search functionality
- Check code highlighting renders correctly
- Verify mermaid diagrams render
- Test responsive design on mobile
- Push to GitLab and verify Pages deployment

## Testing Strategy

### Unit Tests
- N/A - Static site with markdown content

### Integration Tests
- Verify MkDocs builds without errors: `mkdocs build --strict`
- Validate YAML configuration is correct
- Check all internal links resolve correctly
- Verify mermaid diagrams render properly
- Test code highlighting for Python, Bash, YAML, JavaScript

### Edge Cases
- Verify site works with JavaScript disabled (basic functionality)
- Test on slow network connections
- Verify mobile responsiveness
- Test search with special characters
- Verify dark mode toggle persists across pages

## Acceptance Criteria
- [ ] Site deploys successfully to GitLab Pages
- [ ] Landing page displays workshop overview and navigation
- [ ] All 5 pre-workshop setup pages are accessible
- [ ] All 10 concept deep dive pages are accessible
- [ ] All 10 tutorial pages are accessible
- [ ] All 5 reference pages are accessible
- [ ] Search functionality returns relevant results
- [ ] Code blocks display with syntax highlighting
- [ ] Mermaid diagrams render correctly
- [ ] Site is responsive on mobile devices
- [ ] Dark/light mode toggle works
- [ ] Navigation tabs allow quick section switching

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

- `pip install mkdocs-material mkdocs-git-revision-date-localized-plugin` - Install MkDocs dependencies
- `mkdocs build --strict` - Build site and fail on warnings
- `mkdocs serve` - Start local preview server at http://127.0.0.1:8000
- `grep -r "PLACEHOLDER" docs/` - Verify no placeholder content remains
- `find docs -name "*.md" | wc -l` - Verify expected number of markdown files (40+)

## Notes
- Create a git worktree for isolated implementation
- MkDocs Material theme chosen for: documentation focus, built-in search, code highlighting, mermaid support, responsive design
- Site itself demonstrates workshop concepts (agent skills used to plan it, CI/CD automation, etc.)
- Consider enabling offline mode for participants with unreliable connectivity
- Future: Add versioning with mike for workshop updates
- The existing `.agents/skills/using-gitlab-pages/` skill provides deployment patterns and examples
