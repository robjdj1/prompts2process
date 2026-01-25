import { beforeEach, describe, expect, it } from "bun:test";
import { app } from "../src/index";
import { clearDatabase } from "../src/store";

// Strict UUID v4 pattern: version 4 in position 13, variant bits 8-b in position 18
const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const validRocket = {
  finSize: 5,
  finCount: 4,
  fuelAmount: 30,
  noseCone: "pointed",
  bodyDiameter: 3,
  parachuteSize: 20,
};

beforeEach(() => {
  clearDatabase();
});

describe("POST /api/rockets", () => {
  it("creates rocket with valid data and returns 201", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();

    // Verify all input fields preserved
    expect(data.finSize).toBe(validRocket.finSize);
    expect(data.finCount).toBe(validRocket.finCount);
    expect(data.fuelAmount).toBe(validRocket.fuelAmount);
    expect(data.noseCone).toBe(validRocket.noseCone);
    expect(data.bodyDiameter).toBe(validRocket.bodyDiameter);
    expect(data.parachuteSize).toBe(validRocket.parachuteSize);

    // Verify server-generated fields have correct UUID v4 format
    expect(data.id).toMatch(UUID_V4_REGEX);
  });

  it("sets createdAt and updatedAt to same value on creation within request window", async () => {
    const before = Date.now();
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const after = Date.now();
    const data = await res.json();

    const createdAt = new Date(data.createdAt).getTime();
    const updatedAt = new Date(data.updatedAt).getTime();

    // Timestamps are equal on creation
    expect(createdAt).toBe(updatedAt);
    // Timestamps are within test execution window
    expect(createdAt).toBeGreaterThanOrEqual(before);
    expect(createdAt).toBeLessThanOrEqual(after);
  });

  it("rejects invalid data with 400 and returns specific error details", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ finSize: 100 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
    // Verify issues array contains actual validation errors (not just exists)
    expect(Array.isArray(data.issues)).toBe(true);
    expect(data.issues.length).toBeGreaterThanOrEqual(1);
    // Verify the finSize error mentions the max boundary
    const finSizeIssue = data.issues.find((i: { path: string[] }) => i.path[0] === "finSize");
    expect(finSizeIssue).not.toBeUndefined();
    expect(finSizeIssue.message).toContain("10");
  });
});

describe("POST /api/rockets validation boundaries", () => {
  it("accepts finSize at minimum boundary (1)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finSize: 1 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.finSize).toBe(1);
  });

  it("accepts finSize at maximum boundary (10)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finSize: 10 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.finSize).toBe(10);
  });

  it("rejects finSize below minimum (0)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finSize: 0 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
  });

  it("rejects finSize above maximum (11)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finSize: 11 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
  });

  it("accepts finCount at minimum boundary (3)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finCount: 3 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.finCount).toBe(3);
  });

  it("accepts finCount at maximum boundary (4)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finCount: 4 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.finCount).toBe(4);
  });

  it("rejects finCount below minimum (2)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finCount: 2 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
  });

  it("rejects finCount above maximum (5)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finCount: 5 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
  });

  it("rejects non-integer finCount (3.5)", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finCount: 3.5 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
    const finCountIssue = data.issues.find((i: { path: string[] }) => i.path[0] === "finCount");
    expect(finCountIssue).not.toBeUndefined();
  });
});

describe("POST /api/rockets noseCone validation", () => {
  it("accepts noseCone value 'pointed'", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, noseCone: "pointed" }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.noseCone).toBe("pointed");
  });

  it("accepts noseCone value 'rounded'", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, noseCone: "rounded" }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.noseCone).toBe("rounded");
  });

  it("accepts noseCone value 'blunt'", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, noseCone: "blunt" }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.noseCone).toBe("blunt");
  });

  it("rejects invalid noseCone value 'pointy'", async () => {
    const res = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, noseCone: "pointy" }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
    const noseConeIssue = data.issues.find((i: { path: string[] }) => i.path[0] === "noseCone");
    expect(noseConeIssue).not.toBeUndefined();
  });
});

describe("GET /api/rockets/:id", () => {
  it("returns rocket when found with all fields", async () => {
    const createRes = await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    const created = await createRes.json();

    const res = await app.request(`/api/rockets/${created.id}`);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.id).toBe(created.id);
    expect(data.finSize).toBe(validRocket.finSize);
    expect(data.finCount).toBe(validRocket.finCount);
    expect(data.noseCone).toBe(validRocket.noseCone);
  });

  it("returns 404 for non-existent rocket with error message", async () => {
    const res = await app.request("/api/rockets/non-existent-id");
    expect(res.status).toBe(404);
    const data = await res.json();
    expect(data.error).toBe("Not found");
  });
});

describe("GET /api/rockets", () => {
  it("returns empty list when no rockets exist", async () => {
    const res = await app.request("/api/rockets");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual([]);
  });

  it("returns created rockets in list with correct values", async () => {
    await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify(validRocket),
      headers: { "Content-Type": "application/json" },
    });
    await app.request("/api/rockets", {
      method: "POST",
      body: JSON.stringify({ ...validRocket, finSize: 3 }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await app.request("/api/rockets");
    const data = await res.json();

    expect(data).toHaveLength(2);
    const finSizes = data.map((r: { finSize: number }) => r.finSize).sort();
    expect(finSizes).toEqual([3, 5]);
  });

  it("limits rocket list to 10 items", async () => {
    // Create 12 rockets
    for (let i = 1; i <= 12; i++) {
      await app.request("/api/rockets", {
        method: "POST",
        body: JSON.stringify({ ...validRocket, finSize: i > 10 ? 10 : i }),
        headers: { "Content-Type": "application/json" },
      });
    }

    const res = await app.request("/api/rockets");
    const data = await res.json();

    expect(data).toHaveLength(10);
  });
});

describe("POST /api/flights", () => {
  it("logs flight result and returns created flight with UUID", async () => {
    const flight = {
      rocketId: crypto.randomUUID(),
      launchDate: new Date().toISOString(),
      maxAltitude: 150,
      maxVelocity: 45,
      flightDuration: 12,
      phases: [],
      success: true,
    };
    const res = await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(flight),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);

    const data = await res.json();
    expect(data.id).toMatch(UUID_V4_REGEX);
    expect(data.maxAltitude).toBe(150);
    expect(data.maxVelocity).toBe(45);
    expect(data.flightDuration).toBe(12);
    expect(data.success).toBe(true);
  });

  it("creates flight with phase data and returns phases correctly", async () => {
    const flight = {
      rocketId: crypto.randomUUID(),
      launchDate: new Date().toISOString(),
      maxAltitude: 150,
      maxVelocity: 45,
      flightDuration: 12,
      phases: [
        { timestamp: 0, altitude: 0, velocity: 0, phase: "pre-launch" },
        { timestamp: 2, altitude: 10, velocity: 15, phase: "ignition" },
        { timestamp: 5, altitude: 80, velocity: 40, phase: "powered-ascent" },
        { timestamp: 8, altitude: 130, velocity: 25, phase: "coast" },
        { timestamp: 10, altitude: 150, velocity: 0, phase: "apogee" },
        { timestamp: 14, altitude: 50, velocity: -20, phase: "descent" },
        { timestamp: 18, altitude: 0, velocity: -5, phase: "recovery" },
      ],
      success: true,
    };
    const res = await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(flight),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.phases).toHaveLength(7);
    expect(data.phases[0].phase).toBe("pre-launch");
    expect(data.phases[0].altitude).toBe(0);
    expect(data.phases[4].phase).toBe("apogee");
    expect(data.phases[4].altitude).toBe(150);
    expect(data.phases[6].phase).toBe("recovery");
  });

  it("rejects invalid flight data with 400 and specific error details", async () => {
    const res = await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify({ maxAltitude: -100 }),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toBe("Validation failed");
    expect(Array.isArray(data.issues)).toBe(true);
    expect(data.issues.length).toBeGreaterThanOrEqual(1);
  });

  it("rejects negative maxAltitude", async () => {
    const flight = {
      rocketId: crypto.randomUUID(),
      launchDate: new Date().toISOString(),
      maxAltitude: -1,
      maxVelocity: 45,
      flightDuration: 12,
      phases: [],
      success: true,
    };
    const res = await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(flight),
      headers: { "Content-Type": "application/json" },
    });
    expect(res.status).toBe(400);
    const data = await res.json();
    const altitudeIssue = data.issues.find((i: { path: string[] }) => i.path[0] === "maxAltitude");
    expect(altitudeIssue).not.toBeUndefined();
  });
});

describe("GET /api/flights", () => {
  it("returns empty list when no flights exist", async () => {
    const res = await app.request("/api/flights");
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual([]);
  });

  it("created flights appear in list with correct values", async () => {
    const flight = {
      rocketId: crypto.randomUUID(),
      launchDate: new Date().toISOString(),
      maxAltitude: 150,
      maxVelocity: 45,
      flightDuration: 12,
      phases: [],
      success: true,
    };
    await app.request("/api/flights", {
      method: "POST",
      body: JSON.stringify(flight),
      headers: { "Content-Type": "application/json" },
    });

    const res = await app.request("/api/flights");
    const data = await res.json();

    expect(data).toHaveLength(1);
    expect(data[0].maxAltitude).toBe(150);
    expect(data[0].success).toBe(true);
  });

  it("limits flight list to 10 items", async () => {
    // Create 12 flights
    for (let i = 1; i <= 12; i++) {
      const flight = {
        rocketId: crypto.randomUUID(),
        launchDate: new Date().toISOString(),
        maxAltitude: 100 + i,
        maxVelocity: 45,
        flightDuration: 12,
        phases: [],
        success: true,
      };
      await app.request("/api/flights", {
        method: "POST",
        body: JSON.stringify(flight),
        headers: { "Content-Type": "application/json" },
      });
    }

    const res = await app.request("/api/flights");
    const data = await res.json();

    expect(data).toHaveLength(10);
  });
});
