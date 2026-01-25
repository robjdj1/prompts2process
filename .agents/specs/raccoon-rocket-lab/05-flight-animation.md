# Phase 5: Flight Animation

## Phase Description

Build the flight visualization with canvas animation, state machine for flight phases, and scoreboard display. When the user clicks Launch, watch the rocket fly!

## Phase Dependencies

- Phase 3: Physics Engine (simulateFlight function)
- Phase 4: Rocket Designer (design state, Launch button)

## Phase Goals

- Create FlightView component with canvas animation
- Implement flight phase state machine
- Animate rocket through launch → ascent → apogee → descent → landing
- Show parachute deployment at apogee
- Display Scoreboard with results after landing

## Relevant Files

### New Files

```
apps/client/src/
├── components/
│   ├── FlightView.tsx         # Canvas animation
│   ├── LaunchPad.tsx          # Countdown display
│   └── Scoreboard.tsx         # Results display
├── hooks/
│   └── useFlight.ts           # Flight state machine
└── App.tsx                    # Updated with view switching
```

## Step by Step Tasks

### Task 1: Create useFlight Hook
- Create `apps/client/src/hooks/useFlight.ts`
- Manage flight state:
  ```typescript
  interface FlightState {
    phase: FlightPhase;
    trajectory: Position[];
    currentFrame: number;
    result: FlightResult | null;
  }
  ```
- Provide functions: `startFlight(design)`, `reset()`
- When flight starts:
  1. Set phase to COUNTDOWN
  2. After 3 seconds, set phase to LAUNCH
  3. Run `simulateFlight(design)` to get trajectory
  4. Animate through trajectory frames
  5. Set phase to LANDED when complete
  6. Calculate and store FlightResult

### Task 2: Build LaunchPad Component
- Create `apps/client/src/components/LaunchPad.tsx`
- Props: `countdown: number | null`
- Display countdown numbers (3... 2... 1... LAUNCH!)
- Simple centered text display
- Maybe add some visual flair (pulsing, color change)

### Task 3: Build FlightView Component
- Create `apps/client/src/components/FlightView.tsx`
- Props: `trajectory`, `currentFrame`, `phase`, `design`
- Render HTML5 canvas element
- Draw:
  - Sky gradient background
  - Ground at bottom
  - Rocket at current position from trajectory
  - Smoke trail during ascent
  - Parachute when phase is DESCENT
- Use `requestAnimationFrame` for smooth animation
- Scale appropriately (rocket should be visible, not tiny)

### Task 4: Implement Rocket Drawing on Canvas
- Draw rocket body (rectangle)
- Draw nose cone (triangle or curved)
- Draw fins (triangles)
- Rotate rocket based on trajectory angle
- Draw parachute (semi-circle with lines) during descent

### Task 5: Build Scoreboard Component
- Create `apps/client/src/components/Scoreboard.tsx`
- Props: `result: FlightResult`, `onDesignAgain: () => void`
- Display:
  - Max Altitude: X meters
  - Stability: stable/unstable/overstable
  - Landing Speed: X m/s
  - Total Score: X points
- "Design Again" button to return to designer
- Maybe some celebratory styling for high scores

### Task 6: Update App.tsx with View Switching
- Track current view: 'design' | 'flight' | 'results'
- Show RocketDesigner when view is 'design'
- Show FlightView + LaunchPad when view is 'flight'
- Show Scoreboard when view is 'results'
- Wire Launch button to start flight and switch view
- Wire "Design Again" to switch back to design view

### Task 7: Wire Everything Together
- Launch button in RocketDesigner calls `startFlight(design)`
- Flight progresses through phases automatically
- When phase becomes LANDED, switch to results view
- "Design Again" resets flight state and shows designer

### Task 8: Polish Animation
- Ensure animation is smooth (60fps target)
- Add simple smoke/exhaust effect during ascent
- Make parachute appear at apogee
- Show landing impact (soft = gentle stop, crash = bounce?)
- Consider adding sound effects as stretch goal (optional)

## Validation Commands

```bash
# Verify client builds
cd sandbox/raccoon-rocket-lab/apps/client && bun run build

# Verify TypeScript
cd sandbox/raccoon-rocket-lab/apps/client && bun run tsc --noEmit

# Manual testing - start dev server
cd sandbox/raccoon-rocket-lab && bun dev
# Then verify:
# - Click Launch → countdown appears
# - Rocket launches and animates upward
# - Rocket reaches apogee and parachute appears
# - Rocket descends and lands
# - Scoreboard displays with results
# - "Design Again" returns to designer
```

## Success Criteria

- [ ] Launch button triggers countdown
- [ ] Rocket animates smoothly through flight phases
- [ ] Parachute appears during descent
- [ ] Scoreboard displays after landing
- [ ] All FlightPhases are visually distinct
- [ ] "Design Again" returns to designer with fresh state
- [ ] Animation runs at reasonable framerate (30+ fps)
- [ ] Different designs produce visibly different flights

## Notes

- Canvas animation can be tricky - keep the drawing code simple
- The trajectory from `simulateFlight()` provides position data
- Interpolate between trajectory points for smooth animation
- Phase transitions should be visually clear
- Don't spend too much time on visual polish - functional is enough
- Sound effects are optional stretch goal
