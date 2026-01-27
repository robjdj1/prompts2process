import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { unlinkSync } from "node:fs";
import type { FlightResult, RocketDesign } from "@raccoon-rocket-lab/shared";

// Store functions to test (will fail until implemented)
import {
  clearDatabase,
  clearLeaderboard,
  getLeaderboard,
  getRecentFlights,
  getRecentRockets,
  getRocket,
  saveFlight,
  saveRocket,
} from "../src/store";

const TEST_DB_PATH = "test-rockets.sqlite";

const validRocket: RocketDesign = {
  id: crypto.randomUUID(),
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const createFlight = (rocketId: string, overrides: Partial<FlightResult> = {}): FlightResult => ({
  id: crypto.randomUUID(),
  rocketId,
  launchDate: new Date(),
  maxAltitude: 150,
  maxVelocity: 45,
  flightDuration: 12,
  phases: [
    { phase: "pre-launch", timestamp: 0, altitude: 0, velocity: 0 },
    { phase: "apogee", timestamp: 6, altitude: 150, velocity: 0 },
    { phase: "recovery", timestamp: 12, altitude: 0, velocity: -5 },
  ],
  success: true,
  ...overrides,
});

beforeEach(() => {
  clearDatabase();
});

afterEach(() => {
  // Clean up test database file
  try {
    unlinkSync(TEST_DB_PATH);
  } catch {
    // File may not exist, ignore
  }
});

describe("saveRocket", () => {
  it("saves rocket and can retrieve it by id", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const retrieved = getRocket(rocket.id);
    expect(retrieved).not.toBeNull();
    expect(retrieved?.id).toBe(rocket.id);
    expect(retrieved?.finSize).toBe(rocket.finSize);
    expect(retrieved?.finCount).toBe(rocket.finCount);
    expect(retrieved?.noseCone).toBe(rocket.noseCone);
  });

  it("preserves all rocket fields including optional name", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID(), name: "Test Rocket" };
    saveRocket(rocket);

    const retrieved = getRocket(rocket.id);
    expect(retrieved?.name).toBe("Test Rocket");
    expect(retrieved?.bodyDiameter).toBe(rocket.bodyDiameter);
    expect(retrieved?.parachuteSize).toBe(rocket.parachuteSize);
    expect(retrieved?.fuelAmount).toBe(rocket.fuelAmount);
  });

  it("preserves timestamp fields as Date objects", () => {
    const now = new Date();
    const rocket = { ...validRocket, id: crypto.randomUUID(), createdAt: now, updatedAt: now };
    saveRocket(rocket);

    const retrieved = getRocket(rocket.id);
    expect(retrieved?.createdAt).toBeInstanceOf(Date);
    expect(retrieved?.updatedAt).toBeInstanceOf(Date);
    expect(retrieved?.createdAt.getTime()).toBe(now.getTime());
  });
});

describe("getRocket", () => {
  it("returns null for non-existent rocket", () => {
    const result = getRocket("non-existent-id");
    expect(result).toBeNull();
  });
});

describe("getRecentRockets", () => {
  it("returns empty array when no rockets exist", () => {
    const rockets = getRecentRockets(10);
    expect(rockets).toEqual([]);
  });

  it("returns rockets sorted by createdAt descending (newest first)", () => {
    const older = { ...validRocket, id: crypto.randomUUID(), createdAt: new Date("2024-01-01") };
    const newer = { ...validRocket, id: crypto.randomUUID(), createdAt: new Date("2024-06-01") };

    saveRocket(older);
    saveRocket(newer);

    const rockets = getRecentRockets(10);
    expect(rockets).toHaveLength(2);
    expect(rockets[0].id).toBe(newer.id);
    expect(rockets[1].id).toBe(older.id);
  });

  it("respects limit parameter", () => {
    for (let i = 0; i < 5; i++) {
      saveRocket({ ...validRocket, id: crypto.randomUUID() });
    }

    const rockets = getRecentRockets(3);
    expect(rockets).toHaveLength(3);
  });
});

describe("saveFlight", () => {
  it("saves flight with score and can retrieve via getRecentFlights", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const flight = createFlight(rocket.id);
    const score = 85.5;
    saveFlight(flight, score);

    const flights = getRecentFlights(10);
    expect(flights).toHaveLength(1);
    expect(flights[0].id).toBe(flight.id);
    expect(flights[0].maxAltitude).toBe(flight.maxAltitude);
  });

  it("preserves all flight fields including phases array", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const flight = createFlight(rocket.id);
    saveFlight(flight, 75);

    const flights = getRecentFlights(10);
    expect(flights[0].phases).toHaveLength(3);
    expect(flights[0].phases[0].phase).toBe("pre-launch");
    expect(flights[0].phases[1].phase).toBe("apogee");
    expect(flights[0].phases[1].altitude).toBe(150);
  });

  it("preserves optional notes field", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const flight = createFlight(rocket.id, { notes: "Great flight!" });
    saveFlight(flight, 90);

    const flights = getRecentFlights(10);
    expect(flights[0].notes).toBe("Great flight!");
  });
});

describe("getRecentFlights", () => {
  it("returns empty array when no flights exist", () => {
    const flights = getRecentFlights(10);
    expect(flights).toEqual([]);
  });

  it("returns flights sorted by launchDate descending (newest first)", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const older = createFlight(rocket.id, {
      id: crypto.randomUUID(),
      launchDate: new Date("2024-01-01"),
    });
    const newer = createFlight(rocket.id, {
      id: crypto.randomUUID(),
      launchDate: new Date("2024-06-01"),
    });

    saveFlight(older, 70);
    saveFlight(newer, 80);

    const flights = getRecentFlights(10);
    expect(flights).toHaveLength(2);
    expect(flights[0].id).toBe(newer.id);
  });

  it("respects limit parameter", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    for (let i = 0; i < 5; i++) {
      saveFlight(createFlight(rocket.id, { id: crypto.randomUUID() }), 50 + i);
    }

    const flights = getRecentFlights(3);
    expect(flights).toHaveLength(3);
  });
});

describe("getLeaderboard", () => {
  it("returns empty array when no flights exist", () => {
    const leaderboard = getLeaderboard(10);
    expect(leaderboard).toEqual([]);
  });

  it("returns only successful flights", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const successFlight = createFlight(rocket.id, { id: crypto.randomUUID(), success: true });
    const failedFlight = createFlight(rocket.id, { id: crypto.randomUUID(), success: false });

    saveFlight(successFlight, 90);
    saveFlight(failedFlight, 95); // Higher score but failed

    const leaderboard = getLeaderboard(10);
    expect(leaderboard).toHaveLength(1);
    expect(leaderboard[0].flightId).toBe(successFlight.id);
  });

  it("returns flights sorted by score descending (highest first)", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const lowScore = createFlight(rocket.id, { id: crypto.randomUUID() });
    const highScore = createFlight(rocket.id, { id: crypto.randomUUID() });
    const midScore = createFlight(rocket.id, { id: crypto.randomUUID() });

    saveFlight(lowScore, 50);
    saveFlight(highScore, 95);
    saveFlight(midScore, 75);

    const leaderboard = getLeaderboard(10);
    expect(leaderboard).toHaveLength(3);
    expect(leaderboard[0].score).toBe(95);
    expect(leaderboard[1].score).toBe(75);
    expect(leaderboard[2].score).toBe(50);
  });

  it("includes rocket name in leaderboard entry", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID(), name: "Champion Rocket" };
    saveRocket(rocket);

    const flight = createFlight(rocket.id);
    saveFlight(flight, 88);

    const leaderboard = getLeaderboard(10);
    expect(leaderboard[0].rocketName).toBe("Champion Rocket");
  });

  it("includes flight details in leaderboard entry", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    const flight = createFlight(rocket.id, { maxAltitude: 200 });
    saveFlight(flight, 92);

    const leaderboard = getLeaderboard(10);
    expect(leaderboard[0].flightId).toBe(flight.id);
    expect(leaderboard[0].maxAltitude).toBe(200);
    expect(leaderboard[0].score).toBe(92);
  });

  it("respects limit parameter", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID() };
    saveRocket(rocket);

    for (let i = 0; i < 15; i++) {
      saveFlight(createFlight(rocket.id, { id: crypto.randomUUID() }), 50 + i);
    }

    const leaderboard = getLeaderboard(10);
    expect(leaderboard).toHaveLength(10);
    // Highest scores should be in the result
    expect(leaderboard[0].score).toBe(64); // 50 + 14
  });
});

describe("clearLeaderboard", () => {
  it("removes flights but preserves rockets", () => {
    const rocket = { ...validRocket, id: crypto.randomUUID(), name: "Survivor" };
    saveRocket(rocket);

    const flight = createFlight(rocket.id);
    saveFlight(flight, 85);

    expect(getRecentFlights(10)).toHaveLength(1);
    expect(getRocket(rocket.id)).not.toBeNull();

    clearLeaderboard();

    expect(getRecentFlights(10)).toHaveLength(0);
    expect(getRocket(rocket.id)).not.toBeNull();
    expect(getRocket(rocket.id)?.name).toBe("Survivor");
  });

  it("is idempotent on empty database", () => {
    expect(() => clearLeaderboard()).not.toThrow();
    expect(getLeaderboard(10)).toEqual([]);
  });

  it("removes flights from multiple rockets", () => {
    const rocket1 = { ...validRocket, id: crypto.randomUUID(), name: "Rocket A" };
    const rocket2 = { ...validRocket, id: crypto.randomUUID(), name: "Rocket B" };
    saveRocket(rocket1);
    saveRocket(rocket2);

    saveFlight(createFlight(rocket1.id, { id: crypto.randomUUID() }), 70);
    saveFlight(createFlight(rocket1.id, { id: crypto.randomUUID() }), 75);
    saveFlight(createFlight(rocket2.id, { id: crypto.randomUUID() }), 80);

    expect(getRecentFlights(10)).toHaveLength(3);

    clearLeaderboard();

    expect(getRecentFlights(10)).toHaveLength(0);
    expect(getRecentRockets(10)).toHaveLength(2);
  });
});
