import type { FlightPhaseEvent, Position } from "@raccoon-rocket-lab/shared";

const FRAME_INTERVAL = 1000 / 60; // 60fps = ~16.67ms per frame
const FRAME_INTERVAL_SECONDS = FRAME_INTERVAL / 1000;

export function generateTrajectory(phases: FlightPhaseEvent[], duration: number): Position[] {
  const positions: Position[] = [];

  if (phases.length === 0) {
    // Handle empty phases - generate stationary positions
    const frameCount = Math.ceil(duration / FRAME_INTERVAL_SECONDS);
    for (let i = 0; i <= frameCount; i++) {
      positions.push({
        x: 0,
        y: 0,
        time: i * FRAME_INTERVAL_SECONDS,
        velocity: 0,
      });
    }
    return positions;
  }

  const frameCount = Math.ceil(duration / FRAME_INTERVAL_SECONDS);

  for (let i = 0; i <= frameCount; i++) {
    const time = i * FRAME_INTERVAL_SECONDS;

    // Find surrounding phase events for interpolation
    let prevPhase = phases[0];
    let nextPhase = phases[phases.length - 1];

    for (let j = 0; j < phases.length - 1; j++) {
      if (time >= phases[j].timestamp && time <= phases[j + 1].timestamp) {
        prevPhase = phases[j];
        nextPhase = phases[j + 1];
        break;
      }
    }

    // Handle times after last phase
    if (time > phases[phases.length - 1].timestamp) {
      prevPhase = phases[phases.length - 1];
      nextPhase = phases[phases.length - 1];
    }

    // Linear interpolation between phase events
    const phaseDuration = nextPhase.timestamp - prevPhase.timestamp;
    const t = phaseDuration > 0 ? (time - prevPhase.timestamp) / phaseDuration : 0;

    const altitude = prevPhase.altitude + t * (nextPhase.altitude - prevPhase.altitude);
    const velocity = prevPhase.velocity + t * (nextPhase.velocity - prevPhase.velocity);

    positions.push({
      x: 0, // Vertical flight only
      y: Math.max(0, altitude),
      time,
      velocity,
    });
  }

  return positions;
}
