import { beforeEach, describe, expect, it } from "bun:test";
import { app } from "../src/index";
import { clearDatabase } from "../src/store";

const validRocket = {
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
  name: "Test Rocket",
};

const createFlight = (rocketId: string, score: number, success = true) => ({
  rocketId,
  launchDate: new Date().toISOString(),
  maxAltitude: 100 + score, // Vary altitude based on score for verification
  maxVelocity: 45,
  flightDuration: 12,
  phases: [],
  success,
  score, // New field for leaderboard scoring
});

beforeEach(() => {
  clearDatabase();
});

describe("GET /api/leaderboard", () => {
  it("returns 200 with empty array when no flights exist", async () => {
    const res = await app.request("/api/leaderboard");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual([]);
  });

  it("returns successful flights sorted by score descending", async () => {
    // Create a rocket first
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    // Create flights with different scores
    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 60)),
      headers: { "Content-Type": "application/json" },
    });
    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 90)),
      headers: { "Content-Type": "application/json" },
    });
    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 75)),
      headers: { "Content-Type": "application/json" },
    });

    const res = await app.request("/api/leaderboard");
    expect(res.status).toBe(200);
    const data = await res.json();

    expect(data).toHaveLength(3);
    expect(data[0].score).toBe(90);
    expect(data[1].score).toBe(75);
    expect(data[2].score).toBe(60);
  });

  it("excludes failed flights from leaderboard", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    // Create successful and failed flights
    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 80, true)),
      headers: { "Content-Type": "application/json" },
    });
    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 95, false)), // Failed but higher score
      headers: { "Content-Type": "application/json" },
    });

    const res = await app.request("/api/leaderboard");
    const data = await res.json();

    expect(data).toHaveLength(1);
    expect(data[0].score).toBe(80);
    expect(data[0].success).toBe(true);
  });

  it("includes rocket name in leaderboard entry", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, name: "Champion Rocket" }),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 85)),
      headers: { "Content-Type": "application/json" },
    });

    const res = await app.request("/api/leaderboard");
    const data = await res.json();

    expect(data[0].rocketName).toBe("Champion Rocket");
  });

  it("returns correct flight metrics in leaderboard entry", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 77)),
      headers: { "Content-Type": "application/json" },
    });

    const res = await app.request("/api/leaderboard");
    const data = await res.json();

    // Verify actual values, not just property existence
    // createFlight sets maxAltitude = 100 + score
    expect(data[0].score).toBe(77);
    expect(data[0].maxAltitude).toBe(177);
    expect(data[0].success).toBe(true);
    expect(typeof data[0].flightId).toBe("string");
    expect(data[0].flightId.length).toBeGreaterThan(0);
    expect(typeof data[0].launchDate).toBe("string");
    expect(new Date(data[0].launchDate).getTime()).not.toBeNaN();
  });

  it("limits results to 10 by default", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    // Create 15 flights
    for (let i = 0; i < 15; i++) {
      await app.request("/api/flights", {
        method: "POST",
        body: JSON.stringify(createFlight(rocket.id, 50 + i)),
        headers: { "Content-Type": "application/json" },
      });
    }

    const res = await app.request("/api/leaderboard");
    const data = await res.json();

    expect(data).toHaveLength(10);
    // Should have top 10 scores (54-64)
    expect(data[0].score).toBe(64);
    expect(data[9].score).toBe(55);
  });

  it("respects limit query parameter", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    for (let i = 0; i < 10; i++) {
      await app.request("/api/flights", {
        method: "POST",
        body: JSON.stringify(createFlight(rocket.id, 50 + i)),
        headers: { "Content-Type": "application/json" },
      });
    }

    const res = await app.request("/api/leaderboard?limit=5");
    const data = await res.json();

    expect(data).toHaveLength(5);
  });

  it("treats non-numeric limit as default (10)", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    // Create 15 flights
    for (let i = 0; i < 15; i++) {
      await app.request("/api/flights", {
        method: "POST",
        body: JSON.stringify(createFlight(rocket.id, 50 + i)),
        headers: { "Content-Type": "application/json" },
      });
    }

    const res = await app.request("/api/leaderboard?limit=abc");
    expect(res.status).toBe(200);
    const data = await res.json();

    // Non-numeric should fall back to default limit of 10
    expect(data).toHaveLength(10);
  });

  it("treats negative limit as default (10)", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    for (let i = 0; i < 15; i++) {
      await app.request("/api/flights", {
        method: "POST",
        body: JSON.stringify(createFlight(rocket.id, 50 + i)),
        headers: { "Content-Type": "application/json" },
      });
    }

    const res = await app.request("/api/leaderboard?limit=-5");
    expect(res.status).toBe(200);
    const data = await res.json();

    // Negative should fall back to default limit of 10
    expect(data).toHaveLength(10);
  });
});

describe("DELETE /api/leaderboard", () => {
  it("returns 204 and clears all entries", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 85)),
      headers: { "Content-Type": "application/json" },
    });

    const beforeRes = await app.request("/api/leaderboard");
    const beforeData = await beforeRes.json();
    expect(beforeData).toHaveLength(1);

    const deleteRes = await app.request("/api/leaderboard", { method: "DELETE" });
    expect(deleteRes.status).toBe(204);

    const afterRes = await app.request("/api/leaderboard");
    const afterData = await afterRes.json();
    expect(afterData).toEqual([]);
  });

  it("is idempotent on empty database", async () => {
    const res = await app.request("/api/leaderboard", { method: "DELETE" });
    expect(res.status).toBe(204);

    const getRes = await app.request("/api/leaderboard");
    const data = await getRes.json();
    expect(data).toEqual([]);
  });

  it("allows new flights after reset", async () => {
    const rocketRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const rocket = await rocketRes.json();

    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 70)),
      headers: { "Content-Type": "application/json" },
    });

    await app.request("/api/leaderboard", { method: "DELETE" });

    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(createFlight(rocket.id, 90)),
      headers: { "Content-Type": "application/json" },
    });

    const res = await app.request("/api/leaderboard");
    const data = await res.json();
    expect(data).toHaveLength(1);
    expect(data[0].score).toBe(90);
  });
});
