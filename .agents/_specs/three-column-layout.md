# Feature: Three-Column Layout with Side-by-Side Leaderboard

## Feature Description
Reorganize the Raccoon Rocket Lab application from a two-column layout to a three-column layout, moving the Leaderboard from the left sidebar to a dedicated right panel. This better utilizes available screen width by placing the rocket canvas/animation in the center with the leaderboard alongside it on the right.

## User Story
As a user of Raccoon Rocket Lab
I want to see the leaderboard next to the rocket launch area
So that I can monitor my ranking while designing and launching rockets without scrolling the sidebar

## Problem Statement
The current two-column layout places the Leaderboard at the bottom of the left sidebar, requiring users to scroll past the design controls to see it. With plenty of horizontal screen space available on desktop, this is an inefficient use of screen real estate.

## Solution Statement
Transform the layout from a two-column flexbox (40% sidebar / 60% main) to a three-column CSS Grid layout using CSS custom properties for maintainability:
- LEFT (--sidebar-width): Design Parameters controls only
- CENTER (fluid): Observation Window + AI Raccoon Assistant
- RIGHT (--sidebar-width): Leaderboard in dedicated panel

All sizing uses CSS custom properties defined in `index.css`, not hardcoded pixel values.

## Relevant Files

### Files to Modify
- `sandbox/raccoon-rocket-lab/apps/client/src/index.css` - Add CSS custom properties for sidebar widths and spacing
- `sandbox/raccoon-rocket-lab/apps/client/src/App.module.css` - Replace flexbox with CSS Grid, add `.leaderboardPanel` class, add responsive breakpoints
- `sandbox/raccoon-rocket-lab/apps/client/src/App.tsx` - Move `<Leaderboard>` from configPanel to new leaderboardPanel aside element
- `sandbox/raccoon-rocket-lab/apps/client/src/components/Leaderboard.tsx` - Adjust inline width constraints for panel flexibility

### Reference Files (read-only context)
- `sandbox/raccoon-rocket-lab/apps/client/src/components/MissionControl/MissionControl.module.css` - Reference for existing CSS Grid patterns
- `sandbox/raccoon-rocket-lab/apps/client/tests/e2e/mission-control-layout.spec.ts` - Existing layout tests that need updates

## Implementation Plan

### Phase 1: Foundation (CSS Grid Layout)
Update CSS to replace the flexbox layout with CSS Grid using custom properties:

1. Add CSS custom properties to `index.css`:
```css
:root {
  --sidebar-width: 20rem;  /* ~320px at default font size */
  --sidebar-width-tablet: 16rem;
  --spacing-panel: 2rem;
}
```

2. Update `App.module.css`:
- Change `.splitViewport` from `display: flex` to `display: grid`
- Define three-column grid: `grid-template-columns: var(--sidebar-width) 1fr var(--sidebar-width)`
- Add new `.leaderboardPanel` class with matching visual styling to configPanel
- Add responsive breakpoints for tablet and mobile using CSS custom properties

### Phase 2: Core Implementation (Component Restructure)
Update `App.tsx` to move the Leaderboard:
- Remove `<Leaderboard>` from inside the configPanel `<aside>` (lines 104-106)
- Add new `<aside className={styles.leaderboardPanel}>` after `<main>`
- Place `<Leaderboard limit={10} />` inside the new aside

### Phase 3: Integration (Polish and Testing)
- Adjust Leaderboard.tsx inline styles for panel fit
- Update E2E tests for new layout structure
- Verify responsive behavior at all breakpoints

## Step by Step Tasks

### Step 1: Create Git Worktree
- Create isolated worktree: `git worktree add .worktrees/feature-three-column-layout -b feature/three-column-layout`
- Navigate to worktree and install dependencies if needed

### Step 2: Add CSS Custom Properties (`index.css`)
- Add `:root` variables for sidebar widths and spacing:
```css
:root {
  --sidebar-width: 20rem;
  --sidebar-width-tablet: 16rem;
  --spacing-panel: 2rem;
}
```

### Step 3: Update CSS Layout (`App.module.css`)
- Replace `.splitViewport` flexbox with CSS Grid using custom properties:
```css
.splitViewport {
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr var(--sidebar-width);
  grid-template-rows: 1fr;
  height: 100vh;
  overflow: hidden;
}
```
- Update `.configPanel` to use `grid-column: 1`
- Update `.missionControlPanel` to use `grid-column: 2`
- Add new `.leaderboardPanel` class:
```css
.leaderboardPanel {
  grid-column: 3;
  padding: var(--spacing-panel);
  overflow-y: auto;
  background-color: rgba(26, 26, 46, 0.85);
  backdrop-filter: blur(4px);
  display: flex;
  flex-direction: column;
  align-items: center;
}
```
- Add tablet breakpoint: adjust `--sidebar-width` and stack leaderboard
- Add mobile breakpoint: single column stacked layout

### Step 4: Relocate Leaderboard (`App.tsx`)
- Remove the `<div style={{ marginTop: "2rem" }}>` wrapper and `<Leaderboard>` from configPanel (lines 104-106)
- Add new `<aside className={styles.leaderboardPanel}>` element after `</main>` (line 111)
- Place `<Leaderboard limit={10} />` inside the new aside

### Step 5: Adjust Leaderboard Styling (`Leaderboard.tsx`)
- Change `minWidth: "350px"` and `maxWidth: "500px"` to `width: "100%"`
- This allows the Leaderboard to fill the panel width responsively

### Step 6: Update E2E Layout Tests
- Update `mission-control-layout.spec.ts` tests that assume two-column layout
- Tests checking "raccoon takes bottom half" and "observation window takes top half" may need adjustment
- Add new tests for three-column desktop layout verification

### Step 7: Visual Verification
- Start the app: `make web`
- Test desktop (>= 1024px): verify three columns visible
- Test tablet (768-1023px): verify leaderboard stacks below observation window
- Test mobile (< 768px): verify single column stack

### Step 8: Run Full Test Suite
- Execute `make test` from sandbox/raccoon-rocket-lab/
- Verify all tests pass

## Testing Strategy

### Unit Tests
- No new unit tests required for CSS layout changes
- Existing component tests should continue to pass unchanged

### Integration Tests (E2E)
Tests to update in `mission-control-layout.spec.ts`:
- "observation window and raccoon do not overlap" - should still pass
- "no scrolling in mission control panel" - should still pass
- "raccoon takes bottom half of viewport" - may need adjustment for center panel
- "observation window takes top half of viewport" - may need adjustment

New E2E tests to add:
- "leaderboard panel is visible on desktop" - verify right panel renders
- "three columns are horizontally adjacent on desktop" - verify layout structure
- "leaderboard stacks below observation window on tablet" - responsive test

### Edge Cases
- Very long leaderboard (100+ entries): right panel scrolls independently
- Empty leaderboard: panel maintains width with empty state message
- Loading leaderboard: panel shows loading state without layout shift
- Viewport at exact breakpoints (1024px, 768px): correct layout renders

## Acceptance Criteria
1. On desktop (>= 1024px), three columns display horizontally: Design Parameters (left), Observation Window (center), Leaderboard (right)
2. Leaderboard no longer appears in the left sidebar
3. Right panel has consistent visual styling with left sidebar (semi-transparent background, blur effect)
4. Right panel scrolls independently when leaderboard exceeds viewport height
5. Tablet layout (768-1023px) shows two columns with leaderboard below observation window
6. Mobile layout (< 768px) shows single column stacked vertically
7. All existing functionality works (rocket design, launch, flight animation, scoring)
8. All existing tests pass (with necessary updates for layout changes)

## Validation Commands
Execute every command to validate the feature works correctly with zero regressions.

```bash
# Navigate to sandbox
cd /workspaces/prompts2process/sandbox/raccoon-rocket-lab

# Run full test suite (unit + E2E)
make test

# Start the app for visual verification
make web

# In browser, test at multiple viewport widths:
# - 1440px (desktop): Should see three columns
# - 900px (tablet): Should see two columns, leaderboard stacked
# - 375px (mobile): Should see single column

# Run linting
bun run lint

# Stop the app
make web-down
```

## Notes
- Create a git worktree for isolated implementation
- The Leaderboard component is self-contained and can be moved without internal changes
- CSS Grid is preferred over flexbox for the fixed-fluid-fixed column pattern
- The LaunchPad overlay (countdown display) is outside `.splitViewport` and unaffected
- Consider adding `prefers-reduced-motion` media query for layout transitions
- Future enhancement: could add more widgets to the right panel
