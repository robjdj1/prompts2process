import type {
  FlightPhase,
  FlightPhaseEvent,
  NoseCone,
  RocketDesignInput,
} from "@raccoon-rocket-lab/shared";
import { calculateStabilityMargin } from "./stability";

const DRAG_COEFFICIENTS: Record<NoseCone, number> = {
  pointed: 0.3,
  rounded: 0.5,
  blunt: 0.8,
};

const GRAVITY = 9.81;
const TIME_STEP = 0.1;

export function calculateThrust(fuelAmount: number): number[] {
  const duration = Math.floor(fuelAmount / 5);
  const peakThrust = fuelAmount * 10;
  const curve: number[] = [];

  if (duration <= 0) {
    return [0];
  }

  for (let i = 0; i <= duration; i++) {
    const t = i / duration;
    const value = peakThrust * Math.sin(Math.PI * t);
    curve.push(value);
  }

  curve[0] = 0;
  curve[curve.length - 1] = 0;

  return curve;
}

export function calculateDrag(velocity: number, noseCone: NoseCone, bodyDiameter: number): number {
  const cd = DRAG_COEFFICIENTS[noseCone];
  // Scale bodyDiameter from UI units (2-5) to realistic rocket radius in meters
  // A bodyDiameter of 2 corresponds to ~0.05m (5cm) diameter, 5 to ~0.125m (12.5cm)
  const scaledDiameter = bodyDiameter * 0.025;
  const area = Math.PI * (scaledDiameter / 2) ** 2;
  const airDensity = 1.225;

  return 0.5 * airDensity * cd * area * velocity ** 2;
}

interface FlightSimulationResult {
  maxAltitude: number;
  maxVelocity: number;
  flightDuration: number;
  phases: FlightPhaseEvent[];
  success: boolean;
}

export function simulateFlight(design: RocketDesignInput): FlightSimulationResult {
  const thrustCurve = calculateThrust(design.fuelAmount);
  const rocketMass = 1 + design.fuelAmount * 0.05;
  const stabilityMargin = calculateStabilityMargin(
    design.finSize,
    design.finCount,
    design.bodyDiameter,
  );

  let altitude = 0;
  let velocity = 0;
  let time = 0;
  let maxAltitude = 0;
  let maxVelocity = 0;

  const phases: FlightPhaseEvent[] = [];
  let currentPhase: FlightPhase = "pre-launch";

  phases.push({ phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 });

  let thrustIndex = 0;
  let hasLaunched = false;
  let reachedApogee = false;

  while (time < 1000) {
    time += TIME_STEP;

    let thrust = 0;
    if (thrustIndex < thrustCurve.length) {
      thrust = thrustCurve[thrustIndex];
      thrustIndex++;
    }

    const drag = calculateDrag(Math.abs(velocity), design.noseCone, design.bodyDiameter);
    const dragForce = velocity >= 0 ? -drag : drag;

    const acceleration = (thrust + dragForce) / rocketMass - GRAVITY;
    velocity += acceleration * TIME_STEP;

    if (!hasLaunched && altitude === 0 && velocity < 0) {
      velocity = 0;
    }

    if (velocity > 0) {
      hasLaunched = true;
    }

    altitude += velocity * TIME_STEP;

    if (altitude < 0) {
      altitude = 0;
    }

    if (velocity > maxVelocity) {
      maxVelocity = velocity;
    }
    if (altitude > maxAltitude) {
      maxAltitude = altitude;
    }

    const prevPhase: FlightPhase = currentPhase;

    if (currentPhase === "pre-launch" && thrust > 0) {
      currentPhase = "ignition";
    } else if (currentPhase === "ignition" && velocity > 0) {
      currentPhase = "powered-ascent";
    } else if (currentPhase === "powered-ascent" && thrustIndex >= thrustCurve.length) {
      currentPhase = "coast";
    } else if (currentPhase === "coast" && velocity <= 0 && !reachedApogee) {
      currentPhase = "apogee";
      reachedApogee = true;
    } else if (currentPhase === "apogee") {
      currentPhase = "descent";
    } else if (currentPhase === "descent" && altitude <= 0) {
      currentPhase = "recovery";
    }

    if (prevPhase !== currentPhase) {
      const parachuteSize = Math.max(1, design.parachuteSize);
      const terminalVelocity = -30 / parachuteSize;
      const isParachutePhase = currentPhase === "descent" || currentPhase === "recovery";
      phases.push({
        phase: currentPhase,
        timestamp: time,
        altitude: Math.max(0, altitude),
        velocity: isParachutePhase ? terminalVelocity : velocity,
      });
    }

    if (currentPhase === "recovery") {
      break;
    }
  }

  if (phases[phases.length - 1].phase !== "recovery") {
    const parachuteSize = Math.max(1, design.parachuteSize);
    phases.push({
      phase: "recovery",
      timestamp: time,
      altitude: 0,
      velocity: -30 / parachuteSize,
    });
  }

  const success = stabilityMargin >= 1 && stabilityMargin <= 2;

  return {
    maxAltitude,
    maxVelocity,
    flightDuration: time,
    phases,
    success,
  };
}
