import type { FlightResult, RocketDesign } from "@raccoon-rocket-lab/shared";
import { db } from "./db";

export interface LeaderboardEntry {
  flightId: string;
  rocketName: string | null;
  score: number;
  maxAltitude: number;
  success: boolean;
  launchDate: string;
}

// Rockets
export function saveRocket(rocket: RocketDesign): void {
  const stmt = db.prepare(`
    INSERT INTO rockets (id, name, finSize, finCount, fuelAmount, noseCone, bodyDiameter, parachuteSize, createdAt, updatedAt)
    VALUES ($id, $name, $finSize, $finCount, $fuelAmount, $noseCone, $bodyDiameter, $parachuteSize, $createdAt, $updatedAt)
  `);
  stmt.run({
    $id: rocket.id,
    $name: rocket.name ?? null,
    $finSize: rocket.finSize,
    $finCount: rocket.finCount,
    $fuelAmount: rocket.fuelAmount,
    $noseCone: rocket.noseCone,
    $bodyDiameter: rocket.bodyDiameter,
    $parachuteSize: rocket.parachuteSize,
    $createdAt: rocket.createdAt.toISOString(),
    $updatedAt: rocket.updatedAt.toISOString(),
  });
}

export function getRocket(id: string): RocketDesign | null {
  const stmt = db.prepare(`SELECT * FROM rockets WHERE id = $id`);
  const row = stmt.get({ $id: id }) as {
    id: string;
    name: string | null;
    finSize: number;
    finCount: number;
    fuelAmount: number;
    noseCone: string;
    bodyDiameter: number;
    parachuteSize: number;
    createdAt: string;
    updatedAt: string;
  } | null;

  if (!row) return null;

  return {
    id: row.id,
    name: row.name ?? undefined,
    finSize: row.finSize,
    finCount: row.finCount,
    fuelAmount: row.fuelAmount,
    noseCone: row.noseCone as RocketDesign["noseCone"],
    bodyDiameter: row.bodyDiameter,
    parachuteSize: row.parachuteSize,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

export function getRecentRockets(limit: number): RocketDesign[] {
  const stmt = db.prepare(`
    SELECT * FROM rockets
    ORDER BY createdAt DESC
    LIMIT $limit
  `);
  const rows = stmt.all({ $limit: limit }) as Array<{
    id: string;
    name: string | null;
    finSize: number;
    finCount: number;
    fuelAmount: number;
    noseCone: string;
    bodyDiameter: number;
    parachuteSize: number;
    createdAt: string;
    updatedAt: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    name: row.name ?? undefined,
    finSize: row.finSize,
    finCount: row.finCount,
    fuelAmount: row.fuelAmount,
    noseCone: row.noseCone as RocketDesign["noseCone"],
    bodyDiameter: row.bodyDiameter,
    parachuteSize: row.parachuteSize,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }));
}

// Flights
export function saveFlight(flight: FlightResult, score: number): void {
  const stmt = db.prepare(`
    INSERT INTO flights (id, rocketId, launchDate, maxAltitude, maxVelocity, flightDuration, phases, success, notes, score)
    VALUES ($id, $rocketId, $launchDate, $maxAltitude, $maxVelocity, $flightDuration, $phases, $success, $notes, $score)
  `);
  stmt.run({
    $id: flight.id,
    $rocketId: flight.rocketId,
    $launchDate: flight.launchDate.toISOString(),
    $maxAltitude: flight.maxAltitude,
    $maxVelocity: flight.maxVelocity,
    $flightDuration: flight.flightDuration,
    $phases: JSON.stringify(flight.phases),
    $success: flight.success ? 1 : 0,
    $notes: flight.notes ?? null,
    $score: score,
  });
}

export function getRecentFlights(limit: number): FlightResult[] {
  const stmt = db.prepare(`
    SELECT * FROM flights
    ORDER BY launchDate DESC
    LIMIT $limit
  `);
  const rows = stmt.all({ $limit: limit }) as Array<{
    id: string;
    rocketId: string;
    launchDate: string;
    maxAltitude: number;
    maxVelocity: number;
    flightDuration: number;
    phases: string;
    success: number;
    notes: string | null;
    score: number | null;
  }>;

  return rows.map((row) => ({
    id: row.id,
    rocketId: row.rocketId,
    launchDate: new Date(row.launchDate),
    maxAltitude: row.maxAltitude,
    maxVelocity: row.maxVelocity,
    flightDuration: row.flightDuration,
    phases: JSON.parse(row.phases),
    success: row.success === 1,
    notes: row.notes ?? undefined,
  }));
}

// Leaderboard
export function getLeaderboard(limit: number): LeaderboardEntry[] {
  const stmt = db.prepare(`
    SELECT f.id as flightId, f.score, f.maxAltitude, f.success, f.launchDate,
           r.name as rocketName
    FROM flights f
    JOIN rockets r ON f.rocketId = r.id
    WHERE f.success = 1
    ORDER BY f.score DESC
    LIMIT $limit
  `);
  const rows = stmt.all({ $limit: Math.min(limit, 100) }) as Array<{
    flightId: string;
    score: number;
    maxAltitude: number;
    success: number;
    launchDate: string;
    rocketName: string | null;
  }>;

  return rows.map((row) => ({
    flightId: row.flightId,
    rocketName: row.rocketName,
    score: row.score,
    maxAltitude: row.maxAltitude,
    success: row.success === 1,
    launchDate: row.launchDate,
  }));
}

// Leaderboard management
export function clearLeaderboard(): void {
  db.run("DELETE FROM flights");
}

// Utility for testing
export function clearDatabase(): void {
  clearLeaderboard();
  db.run("DELETE FROM rockets");
}
