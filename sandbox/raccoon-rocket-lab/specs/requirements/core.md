---
feature: Raccoon Rocket Lab - Existing Functionality
identifier: RLAB-CORE
status: complete
version: 1.0.0
documented_date: 2025-08-16
---

# Raccoon Rocket Lab Specification

This document captures the existing functionality of the Raccoon Rocket Lab application as observed through visual exploration. It serves as a baseline for future changes.

## Overview

Raccoon Rocket Lab is a rocket design and launch simulation application. Users configure rocket parameters, receive real-time stability feedback, and simulate launches to receive performance scores.

## Application States

The application has three distinct states:

1. **Design State**: Users configure rocket parameters
2. **Countdown State**: Brief countdown before launch simulation
3. **Results State**: Display of launch outcome and leaderboard

---

## Design Parameters

The rocket design includes six configurable parameters with defined ranges:

| Parameter | Range | Unit | Affects Stability | Affects Flight |
|-----------|-------|------|-------------------|----------------|
| Fin Size | 1 - 10 | cm | Yes | Indirectly |
| Fin Count | 3 or 4 | fins | Yes | Indirectly |
| Fuel Amount | 10 - 50 | g | No | Altitude |
| Nose Cone | pointed, rounded, blunt | - | No | Drag coefficient |
| Body Diameter | 2 - 5 | cm | Yes | Indirectly |
| Parachute Size | 10 - 30 | cm | No | Landing speed |

## Stability Business Rules

**Stability Margin Calculation:**
- Margin is calculated from fin size, fin count, and body diameter
- Larger fins increase margin
- More fins increase margin
- Larger body diameter decreases margin

**Stability Classification:**
- Unstable: margin < 1.0
- Stable: 1.0 ≤ margin ≤ 2.0
- Overstable: margin > 2.0

## Score Calculation Rules

Maximum possible score: 100 points

**Score Components:**
- Altitude: 0-50 points (based on maximum altitude achieved)
- Stability bonus: Unstable (0), Overstable (15), Stable (25)
- Landing: 0-25 points (slower landing = higher points)

## Requirements

All requirements follow EARS (Easy Approach to Requirements Syntax) notation.

### RLAB-CORE-REQ-1: Rocket Design Configuration

RLAB-CORE-REQ-1.1: The application shall allow users to configure fin size, fin count, fuel amount, nose cone shape, body diameter, and parachute size within defined parameter ranges.

RLAB-CORE-REQ-1.2: When the user modifies any design parameter, the application shall update the visual rocket preview to reflect the current configuration.

RLAB-CORE-REQ-1.3: When the user requests reset, the application shall restore all design parameters to their default values.

**Acceptance Criteria:**

- **Given** the application is in Design State
  **When** the user modifies fin size to 10 cm
  **Then** the rocket preview displays larger fins

- **Given** the application is in Design State
  **When** the user modifies nose cone to rounded
  **Then** the rocket preview displays a rounded nose cone

- **Given** parameters have been modified
  **When** the user requests reset
  **Then** all parameters return to default values

---

### RLAB-CORE-REQ-2: Stability Validation

RLAB-CORE-REQ-2.1: When the user modifies fin size, fin count, or body diameter, the application shall recalculate the stability margin.

RLAB-CORE-REQ-2.2: The application shall display the current stability margin and classification status.

RLAB-CORE-REQ-2.3: While the stability classification is "Unstable", the application shall prevent the user from launching.

RLAB-CORE-REQ-2.4: While the stability classification is "Stable" or "Overstable", the application shall allow the user to launch.

**Acceptance Criteria:**

- **Given** fin size is 1 cm with other default values
  **When** stability is calculated
  **Then** the stability margin is approximately 0.43 and classification is "Unstable"

- **Given** fin size is 10 cm with other default values
  **When** stability is calculated
  **Then** the stability margin is approximately 2.83 and classification is "Overstable"

- **Given** stability classification is "Unstable"
  **When** the user attempts to launch
  **Then** the launch action is prevented

- **Given** stability classification is "Stable"
  **When** the user attempts to launch
  **Then** the launch proceeds

---

### RLAB-CORE-REQ-3: Flight Simulation

RLAB-CORE-REQ-3.1: When the user initiates launch, the application shall simulate rocket flight based on the current design parameters.

RLAB-CORE-REQ-3.2: When simulating flight, the application shall calculate maximum altitude based on fuel amount and aerodynamic properties.

RLAB-CORE-REQ-3.3: When simulating flight, the application shall calculate landing speed based on parachute size.

RLAB-CORE-REQ-3.4: When simulating flight, the application shall apply nose cone drag coefficients (pointed: 0.3, rounded: 0.5, blunt: 0.8).

RLAB-CORE-REQ-3.5: If the stability classification is "Stable", then the flight simulation shall result in a successful landing.

RLAB-CORE-REQ-3.6: If the stability classification is "Overstable", then the flight simulation shall result in a crash.

**Acceptance Criteria:**

- **Given** a stable rocket with 50g fuel
  **When** flight is simulated
  **Then** maximum altitude is higher than a rocket with 10g fuel

- **Given** a rocket with 10cm parachute
  **When** flight is simulated
  **Then** landing speed is approximately 3.0 m/s

- **Given** a rocket with 30cm parachute
  **When** flight is simulated
  **Then** landing speed is approximately 1.0 m/s

- **Given** a stable rocket is launched
  **When** flight simulation completes
  **Then** the result indicates successful landing

- **Given** an overstable rocket is launched
  **When** flight simulation completes
  **Then** the result indicates crash

---

### RLAB-CORE-REQ-4: Performance Scoring

RLAB-CORE-REQ-4.1: When a flight completes, the application shall calculate a score based on altitude achieved, stability classification, and landing speed.

RLAB-CORE-REQ-4.2: When calculating score, the application shall award 0-50 points for altitude.

RLAB-CORE-REQ-4.3: When calculating score, the application shall award stability bonus points: 0 for unstable, 15 for overstable, 25 for stable.

RLAB-CORE-REQ-4.4: When calculating score, the application shall award 0-25 points for landing performance.

RLAB-CORE-REQ-4.5: The application shall limit the total score to a maximum of 100 points.

**Acceptance Criteria:**

- **Given** a stable rocket with default parameters
  **When** the flight completes
  **Then** the score is 49 points

- **Given** an overstable rocket
  **When** the flight completes
  **Then** the stability bonus is 15 points instead of 25

- **Given** a stable rocket with 10cm parachute
  **When** the flight completes
  **Then** the landing points are reduced compared to a 20cm parachute

---

### RLAB-CORE-REQ-5: Flight Results

RLAB-CORE-REQ-5.1: When a flight completes, the application shall display the maximum altitude, stability classification, landing speed, and score.

RLAB-CORE-REQ-5.2: When a stable rocket completes flight, the application shall indicate success.

RLAB-CORE-REQ-5.3: When an overstable rocket completes flight, the application shall indicate crash.

**Acceptance Criteria:**

- **Given** a stable rocket completes flight
  **When** results are displayed
  **Then** a success indicator is shown with altitude, stability, landing speed, and score

- **Given** an overstable rocket completes flight
  **When** results are displayed
  **Then** a crash indicator is shown with flight metrics

---

### RLAB-CORE-REQ-6: Leaderboard

RLAB-CORE-REQ-6.1: When a successful flight completes, the application shall record the flight in the leaderboard with rocket name, altitude, and score.

RLAB-CORE-REQ-6.2: If a flight is unsuccessful, then the application shall not add the flight to the leaderboard.

RLAB-CORE-REQ-6.3: The application shall display leaderboard entries ranked by score in descending order.

RLAB-CORE-REQ-6.4: The application shall persist leaderboard data across sessions.

**Acceptance Criteria:**

- **Given** a successful flight completes with score 49
  **When** the leaderboard is displayed
  **Then** the flight appears in the ranked list

- **Given** an unsuccessful flight completes
  **When** the leaderboard is displayed
  **Then** the flight does not appear in the list

- **Given** the application is restarted
  **When** the leaderboard is displayed
  **Then** previously recorded flights are still present

---

## Edge Cases

| Scenario | Expected Behavior |
|----------|-------------------|
| Parameters result in stability margin < 1.0 | Launch prevented |
| Parameters result in stability margin > 2.0 | Launch allowed but results in crash |
| All stability-affecting parameters at minimum | Typically produces unstable rocket |
| All stability-affecting parameters at maximum | May produce overstable rocket |
