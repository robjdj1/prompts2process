# Phase 4: Rocket Designer UI

## Phase Description

Build the rocket designer interface with parameter sliders, live rocket preview, and stability indicator. Users adjust design parameters and see immediate visual feedback.

## Phase Dependencies

- Phase 1: Foundation (React setup, shared types)
- Phase 3: Physics Engine (stability calculations)

## Phase Goals

- Create reusable ParameterSlider component
- Build RocketDesigner with all 6 parameter controls
- Build SVG RocketPreview that updates live
- Add stability indicator (red/yellow/green)
- Wire up state management with React hooks

## Relevant Files

**Reference:** Load `/developing-with-fearnstack` skill:
- `domains/frontend/react-19.md` - React patterns

### New Files

```
apps/client/src/
├── components/
│   ├── ParameterSlider.tsx
│   ├── RocketDesigner.tsx
│   ├── RocketPreview.tsx
│   └── StabilityIndicator.tsx
├── hooks/
│   └── useRocketDesign.ts
└── App.tsx                    # Updated to show designer
```

## Step by Step Tasks

### Task 1: Create useRocketDesign Hook
- Create `apps/client/src/hooks/useRocketDesign.ts`
- Manage `RocketDesign` state with sensible defaults:
  ```typescript
  const defaultDesign: RocketDesign = {
    finSize: 5,
    finCount: 4,
    fuelAmount: 30,
    noseCone: 'pointed',
    bodyDiameter: 3,
    parachuteSize: 20,
  };
  ```
- Return `{ design, updateDesign, resetDesign }`
- `updateDesign` accepts partial updates

### Task 2: Build ParameterSlider Component
- Create `apps/client/src/components/ParameterSlider.tsx`
- Props: `label`, `value`, `min`, `max`, `step`, `unit`, `onChange`
- Render label, range input, and current value display
- Style simply with inline styles or minimal CSS

### Task 3: Build StabilityIndicator Component
- Create `apps/client/src/components/StabilityIndicator.tsx`
- Props: `rating: 'unstable' | 'stable' | 'overstable'`
- Display colored circle/badge:
  - Red for unstable
  - Green for stable
  - Yellow for overstable
- Show text label with rating

### Task 4: Build RocketPreview Component
- Create `apps/client/src/components/RocketPreview.tsx`
- Props: `design: RocketDesign`
- Render SVG rocket that reflects design:
  - Body height/width based on bodyDiameter
  - Fins sized by finSize, count by finCount
  - Nose cone shape matches noseCone type
  - Parachute shown at top (folded)
- Keep it simple but recognizable as a rocket

### Task 5: Build RocketDesigner Component
- Create `apps/client/src/components/RocketDesigner.tsx`
- Use `useRocketDesign` hook for state
- Render 6 ParameterSliders:
  - Fin Size: 1-10 cm, step 0.5
  - Fin Count: 3 or 4 (use buttons or select, not slider)
  - Fuel: 10-50 g, step 5
  - Nose Cone: pointed/rounded/blunt (dropdown or buttons)
  - Body Diameter: 2-5 cm, step 0.5
  - Parachute: 10-30 cm, step 5
- Show RocketPreview with current design
- Calculate and show StabilityIndicator
- Add "Launch" button (disabled if unstable)
- Add "Reset" button

### Task 6: Wire Up Stability Calculation
- Import `calculateStabilityMargin`, `getStabilityRating` from lib
- Calculate stability whenever design changes
- Pass rating to StabilityIndicator
- Disable Launch button when rating is 'unstable'

### Task 7: Update App.tsx
- Import RocketDesigner
- Replace placeholder content with RocketDesigner
- Add simple header: "Raccoon Rocket Lab"
- Add basic page styling

### Task 8: Add Basic Styling
- Keep it minimal but usable
- Ensure sliders are wide enough to use
- Ensure rocket preview is visible and sized well
- Make stability indicator prominent

## Validation Commands

```bash
# Verify client builds without errors
cd sandbox/raccoon-rocket-lab/apps/client && bun run build

# Verify TypeScript compiles
cd sandbox/raccoon-rocket-lab/apps/client && bun run tsc --noEmit

# Start dev server and visually verify
cd sandbox/raccoon-rocket-lab && bun dev
# Then manually check:
# - All sliders appear and are adjustable
# - Rocket preview updates when sliders change
# - Stability indicator changes color based on fin size
# - Launch button disabled when unstable
```

## Success Criteria

- [ ] All 6 design parameters have working controls
- [ ] RocketPreview SVG updates live as parameters change
- [ ] StabilityIndicator shows correct color for current design
- [ ] Launch button is disabled when stability is 'unstable'
- [ ] Reset button returns all parameters to defaults
- [ ] Client builds without errors
- [ ] UI is usable (sliders work, buttons clickable)

## Notes

- SVG rocket doesn't need to be beautiful - recognizable is enough
- Fin count and nose cone work better as buttons than sliders
- The stability calculation uses functions from Phase 3
- Launch button will be wired to flight animation in Phase 5
- Keep component files focused - one component per file
