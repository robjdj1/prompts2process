export type NoseCone = "pointed" | "rounded" | "blunt";

export type FlightPhase =
  | "pre-launch"
  | "ignition"
  | "powered-ascent"
  | "coast"
  | "apogee"
  | "descent"
  | "recovery";

export interface RocketDesignInput {
  finSize: number;
  finCount: number;
  fuelAmount: number;
  noseCone: NoseCone;
  bodyDiameter: number;
  parachuteSize: number;
  name?: string;
}

export interface RocketDesign extends RocketDesignInput {
  id: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FlightResult {
  id: string;
  rocketId: string;
  launchDate: Date;
  maxAltitude: number;
  maxVelocity: number;
  flightDuration: number;
  phases: FlightPhaseEvent[];
  success: boolean;
  notes?: string;
  score?: number;
}

export interface FlightPhaseEvent {
  phase: FlightPhase;
  timestamp: number;
  altitude: number;
  velocity: number;
}

export interface HealthResponse {
  status: "ok" | "error";
  timestamp: string;
  version?: string;
}

export interface Position {
  x: number;
  y: number;
  time: number;
  velocity: number;
}
