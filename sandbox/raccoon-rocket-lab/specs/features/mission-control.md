---
feature: Split Viewport Mission Control UI
identifier: RLAB-MISSION
status: complete
aesthetic: Point-and-click adventure game (Pajama Sam, Putt-Putt style)
---

# Split Viewport Mission Control UI Specification

## Summary

Transform the Raccoon Rocket Lab interface from a view-switching paradigm to a persistent split-viewport layout. The right panel becomes an immersive mission control environment where users watch launches through an observation window while an AI raccoon companion provides reactive commentary and assistance. The aesthetic draws from classic point-and-click adventure games.

## Design Decisions

| Question | Decision |
|----------|----------|
| Panel arrangement | Two panels: Config form (left) + Mission control environment (right) |
| Control state during launch | Disabled/locked during countdown and flight |
| Results display | Part of the mission control environment, game-like presentation |
| Leaderboard visibility | Togglable (adventure game UI style) |
| Raccoon behaviors | Full character: reactive, helpful, personality-driven |
| Raccoon position | Inside mission control environment, at a console |
| Raccoon expression | Speech bubbles + animations |
| Window aesthetics | Full environment - the entire right panel IS mission control |
| Animation style | Realistic rocket flight viewed through the observation window |
| Idle state | Full scene: rocket on pad, raccoon at station, mission control active |

## Requirements

All requirements follow EARS (Easy Approach to Requirements Syntax) notation.

### RLAB-MISSION-REQ-1: Split Viewport Layout

RLAB-MISSION-REQ-1.1: The application shall display the configuration panel and mission control environment simultaneously in a split viewport.

RLAB-MISSION-REQ-1.2: While the application is in any state, the configuration panel shall remain visible.

RLAB-MISSION-REQ-1.3: While a launch is in progress, the application shall disable all configuration controls.

RLAB-MISSION-REQ-1.4: When a launch completes, the application shall re-enable all configuration controls.

**Acceptance Criteria:**

- **Given** the application is loaded
  **When** the page renders
  **Then** the configuration panel is visible on the left and the mission control environment is visible on the right

- **Given** the user clicks the Launch button
  **When** the countdown begins
  **Then** all configuration controls become disabled and remain disabled until flight completes

- **Given** a flight has completed
  **When** results are displayed
  **Then** configuration controls become enabled again

---

### RLAB-MISSION-REQ-2: Mission Control Environment

RLAB-MISSION-REQ-2.1: The application shall render the right panel as a mission control room environment with point-and-click adventure game aesthetics.

RLAB-MISSION-REQ-2.2: The mission control environment shall include an observation window displaying the launch pad.

RLAB-MISSION-REQ-2.3: The mission control environment shall include an AI raccoon character positioned at a control console.

RLAB-MISSION-REQ-2.4: The observation window shall occupy the top half of the mission control environment without overlapping other elements.

RLAB-MISSION-REQ-2.5: The raccoon character shall occupy the bottom half of the mission control environment without overlapping other elements.

RLAB-MISSION-REQ-2.6: The application shall display the mission control environment without vertical or horizontal scrolling.

**Acceptance Criteria:**

- **Given** the application is loaded
  **When** the user views the right panel
  **Then** they see an illustrated mission control room environment that evokes classic point-and-click adventure games

- **Given** the application is loaded
  **When** the page renders
  **Then** an AI raccoon character is visible at a console in the mission control environment

- **Given** the application is loaded
  **When** the user views the mission control environment
  **Then** the observation window occupies the top half and the raccoon occupies the bottom half with no overlap

- **Given** the application is loaded
  **When** the user views the interface
  **Then** no scrollbars appear and all content fits within the viewport

---

### RLAB-MISSION-REQ-3: Observation Window Display

RLAB-MISSION-REQ-3.1: While no launch is in progress, the observation window shall display the current rocket design on the launch pad.

RLAB-MISSION-REQ-3.2: When the user modifies the rocket design, the observation window shall update to show the modified rocket on the launch pad.

RLAB-MISSION-REQ-3.3: When a launch is in progress, the observation window shall display the rocket ascending through the sky.

**Acceptance Criteria:**

- **Given** the user has configured a rocket
  **When** no launch is in progress
  **Then** the observation window shows the configured rocket sitting on the launch pad

- **Given** the user changes fin size to 10 cm
  **When** the rocket preview updates
  **Then** the observation window displays the rocket with larger fins on the launch pad

- **Given** a launch is in progress
  **When** the rocket ascends
  **Then** the observation window shows the rocket flying through the sky

---

### RLAB-MISSION-REQ-4: Raccoon Launch Reactions

RLAB-MISSION-REQ-4.1: When countdown begins, the raccoon shall display anticipation animation.

RLAB-MISSION-REQ-4.2: When a launch succeeds, the raccoon shall display celebration animation.

RLAB-MISSION-REQ-4.3: When a launch succeeds, the raccoon shall display a congratulatory message via speech bubble.

RLAB-MISSION-REQ-4.4: When a launch fails, the raccoon shall display concern animation.

RLAB-MISSION-REQ-4.5: When a launch fails, the raccoon shall display an encouraging message via speech bubble.

**Acceptance Criteria:**

- **Given** the user initiates a launch
  **When** the countdown displays "3"
  **Then** the raccoon shows anticipation animation

- **Given** a launch is successful
  **When** the rocket lands safely
  **Then** the raccoon shows celebration animation and a congratulatory speech bubble appears

- **Given** a launch fails
  **When** the rocket crashes
  **Then** the raccoon shows concerned animation and an encouraging speech bubble appears

---

### RLAB-MISSION-REQ-5: Raccoon Interactive Assistance

RLAB-MISSION-REQ-5.1: The raccoon shall provide helpful tips about rocket configuration via speech bubbles.

RLAB-MISSION-REQ-5.2: While no launch is in progress and no other animation is active, the raccoon shall display idle animations.

**Acceptance Criteria:**

- **Given** the user has configured an unstable rocket
  **When** the stability status shows "Unstable"
  **Then** the raccoon may display a tip about improving stability via speech bubble

- **Given** no launch is in progress
  **When** the raccoon is idle
  **Then** the raccoon displays idle animations such as checking instruments or looking around

---

### RLAB-MISSION-REQ-6: In-Environment Launch Display

RLAB-MISSION-REQ-6.1: When countdown begins, the application shall display countdown within the mission control environment.

RLAB-MISSION-REQ-6.2: When countdown begins, the application shall not hide or minimize the configuration panel.

RLAB-MISSION-REQ-6.3: When countdown reaches zero, the application shall begin the launch animation within the observation window.

**Acceptance Criteria:**

- **Given** the user clicks Launch
  **When** countdown begins
  **Then** countdown numbers appear within the mission control environment and the configuration panel remains visible but disabled

- **Given** countdown reaches zero
  **When** launch initiates
  **Then** the rocket begins ascending in the observation window

---

### RLAB-MISSION-REQ-7: In-Environment Results Display

RLAB-MISSION-REQ-7.1: When a flight completes, the application shall display flight results within the mission control environment.

RLAB-MISSION-REQ-7.2: When displaying results, the application shall include maximum altitude, stability classification, landing speed, and score.

RLAB-MISSION-REQ-7.3: When displaying results, the raccoon shall provide commentary about the flight performance.

**Acceptance Criteria:**

- **Given** a flight has completed
  **When** results are displayed
  **Then** results appear on screens or readouts within the mission control environment

- **Given** a flight has completed with a high score
  **When** results are displayed
  **Then** the raccoon provides celebratory commentary via speech bubble

- **Given** a flight has completed with a low score
  **When** results are displayed
  **Then** the raccoon provides encouraging commentary via speech bubble

---

### RLAB-MISSION-REQ-8: Togglable Leaderboard

RLAB-MISSION-REQ-8.1: While the leaderboard toggle is off, the application shall hide leaderboard data.

RLAB-MISSION-REQ-8.2: When the user activates the leaderboard toggle, the application shall display leaderboard entries within or alongside the mission control environment.

RLAB-MISSION-REQ-8.3: The leaderboard display shall match the adventure game aesthetic of the mission control environment.

**Acceptance Criteria:**

- **Given** the application is loaded
  **When** the user views the interface
  **Then** the leaderboard is not visible by default

- **Given** the user clicks the leaderboard toggle
  **When** the leaderboard appears
  **Then** it displays within or alongside the mission control environment and matches the adventure game aesthetic


## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| Launch initiated while previous results displayed | New countdown begins, previous results clear, raccoon reacts to new launch |
| Rapid successive launch attempts | Launch button remains disabled until current flight completes |
| Rocket design changes while on pad | Observation window updates to show new rocket configuration |
| Multiple raccoon speech bubbles triggered rapidly | Speech bubbles queue or replace previous bubble without overlap |
| Window resized or viewport changed | Layout maintains 50/50 split, no overlap, no scrolling |
| Elements exceed container bounds | Layout uses overflow: hidden, content fits within viewport |

## Visual References

The aesthetic should draw from:
- **Pajama Sam** - Warm, inviting environments with character-driven interactions
- **Putt-Putt series** - Friendly characters, speech bubbles, illustrated backgrounds
- **Classic LucasArts adventures** - Rich, detailed environments that feel alive

## Implementation Suggestions

*Note: These are suggestions for implementers, not requirements. Implementation teams may choose alternative approaches.*

- The current rocket preview SVG may need to be reimagined as a pad view or illustrated scene
- Speech bubble system should support queued messages and auto-dismiss to handle edge cases
- The "Design Again" button becomes unnecessary since the form is always visible
- Consider subtle ambient animations in mission control (blinking lights, moving gauges) to enhance atmosphere
- Accessibility: ensure speech bubble text is readable, animations respect reduced-motion preferences
