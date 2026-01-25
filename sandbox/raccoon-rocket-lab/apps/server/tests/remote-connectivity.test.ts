import { afterAll, beforeAll, describe, expect, it } from "bun:test";

/**
 * Remote Connectivity Tests
 *
 * These tests verify HTTP-level behavior using actual fetch() calls,
 * simulating a remote client connecting to the server over the network.
 *
 * Requirements tested:
 * 1. Health endpoint responds to remote clients
 * 2. CORS headers allow cross-origin requests
 * 3. API operations work over HTTP
 */

const SERVER_PORT = 3099;
const BASE_URL = `http://localhost:${SERVER_PORT}`;

// Valid rocket data structure per requirements
const validRocket = {
  finSize: 5, // 1-10
  finCount: 4, // 3 | 4
  fuelAmount: 30, // 10-50
  noseCone: "pointed", // "pointed" | "rounded"
  bodyDiameter: 3, // 2-5
  parachuteSize: 20, // 10-30
};

let serverProcess: ReturnType<typeof Bun.spawn> | null = null;

// Resolve server directory relative to test file location
const serverDir = import.meta.dir.replace("/tests", "");

beforeAll(async () => {
  // Start the server on a dedicated test port
  serverProcess = Bun.spawn(["bun", "run", "src/index.ts"], {
    cwd: serverDir,
    env: { ...process.env, PORT: String(SERVER_PORT) },
    stdout: "pipe",
    stderr: "pipe",
  });

  // Wait for server to be ready by polling the health endpoint
  const maxAttempts = 30;
  const delayMs = 100;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await fetch(`${BASE_URL}/api/health`);
      if (response.ok) {
        return; // Server is ready
      }
    } catch {
      // Server not ready yet, continue polling
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  throw new Error(`Server failed to start within ${(maxAttempts * delayMs) / 1000} seconds`);
});

afterAll(() => {
  if (serverProcess) {
    serverProcess.kill();
  }
});

describe("REQUIREMENT 1: Health endpoint responds to remote clients", () => {
  it("should return HTTP 200 OK when GET /api/health is called", async () => {
    // Given a remote client making a request
    // When GET /api/health is called
    const response = await fetch(`${BASE_URL}/api/health`);

    // Then the response status should be 200
    expect(response.status).toBe(200);
  });

  it("should return JSON body with status field equal to 'ok'", async () => {
    // Given a remote client
    // When GET /api/health is called
    const response = await fetch(`${BASE_URL}/api/health`);
    const body = await response.json();

    // Then the body should contain status: "ok"
    expect(body.status).toBe("ok");
  });

  it("should return JSON body with timestamp field that is a valid ISO date string", async () => {
    // Given a remote client
    // When GET /api/health is called
    const response = await fetch(`${BASE_URL}/api/health`);
    const body = await response.json();

    // Then the body should contain a valid ISO date string in timestamp field
    expect(body.timestamp).toBeDefined();
    expect(typeof body.timestamp).toBe("string");

    // Verify it parses as a valid date
    const parsedDate = new Date(body.timestamp);
    expect(parsedDate.toString()).not.toBe("Invalid Date");

    // Verify it's in ISO format (contains T and ends with Z or timezone offset)
    expect(body.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  it("should return JSON body with version field that is a string", async () => {
    // Given a remote client
    // When GET /api/health is called
    const response = await fetch(`${BASE_URL}/api/health`);
    const body = await response.json();

    // Then the body should contain a version field that is a string
    expect(body.version).toBeDefined();
    expect(typeof body.version).toBe("string");
    expect(body.version.length).toBeGreaterThan(0);
  });
});

describe("REQUIREMENT 2: CORS headers allow cross-origin requests", () => {
  it("should include Access-Control-Allow-Origin header when Origin header is sent", async () => {
    // Given a remote client sending an Origin header (simulating cross-origin request)
    const originHeader = "http://example.com";

    // When a request is made with an Origin header
    const response = await fetch(`${BASE_URL}/api/health`, {
      headers: {
        Origin: originHeader,
      },
    });

    // Then the response should include Access-Control-Allow-Origin header
    const corsHeader = response.headers.get("Access-Control-Allow-Origin");
    expect(corsHeader).not.toBeNull();
    // The header should either be "*" or match the origin
    expect(corsHeader === "*" || corsHeader === originHeader).toBe(true);
  });

  it("should return success status for OPTIONS preflight request to /api/rockets", async () => {
    // Given a remote client making a CORS preflight request
    // When OPTIONS /api/rockets is called
    const response = await fetch(`${BASE_URL}/api/rockets`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://example.com",
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "Content-Type",
      },
    });

    // Then the response status should be less than 300 (success)
    expect(response.status).toBeLessThan(300);
  });

  it("should include CORS headers in OPTIONS preflight response", async () => {
    // Given a CORS preflight request
    const response = await fetch(`${BASE_URL}/api/rockets`, {
      method: "OPTIONS",
      headers: {
        Origin: "http://example.com",
        "Access-Control-Request-Method": "POST",
      },
    });

    // Then CORS-related headers should be present
    const allowOrigin = response.headers.get("Access-Control-Allow-Origin");
    expect(allowOrigin).not.toBeNull();
  });
});

describe("REQUIREMENT 3: API operations work over HTTP", () => {
  describe("POST /api/rockets with valid rocket data", () => {
    it("should return 201 Created when valid rocket data is posted", async () => {
      // Given valid rocket data per the requirements
      const rocketData = { ...validRocket };

      // When POST /api/rockets is called with valid data
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(rocketData),
      });

      // Then the response status should be 201
      expect(response.status).toBe(201);
    });

    it("should return response body with an id field when rocket is created", async () => {
      // Given valid rocket data
      const rocketData = { ...validRocket };

      // When POST /api/rockets is called
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(rocketData),
      });
      const body = await response.json();

      // Then the response body should contain an id field
      expect(body.id).toBeDefined();
      expect(typeof body.id).toBe("string");
      expect(body.id.length).toBeGreaterThan(0);
    });

    it("should preserve submitted rocket data in the response", async () => {
      // Given valid rocket data with specific values
      const rocketData = {
        finSize: 3,
        finCount: 3,
        fuelAmount: 25,
        noseCone: "rounded" as const,
        bodyDiameter: 4,
        parachuteSize: 15,
      };

      // When POST /api/rockets is called
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(rocketData),
      });
      const body = await response.json();

      // Then the response should contain the submitted data
      expect(body.finSize).toBe(rocketData.finSize);
      expect(body.finCount).toBe(rocketData.finCount);
      expect(body.fuelAmount).toBe(rocketData.fuelAmount);
      expect(body.noseCone).toBe(rocketData.noseCone);
      expect(body.bodyDiameter).toBe(rocketData.bodyDiameter);
      expect(body.parachuteSize).toBe(rocketData.parachuteSize);
    });
  });

  describe("GET /api/rockets returns rocket list", () => {
    it("should return 200 OK when GET /api/rockets is called", async () => {
      // Given a remote client
      // When GET /api/rockets is called
      const response = await fetch(`${BASE_URL}/api/rockets`);

      // Then the response status should be 200
      expect(response.status).toBe(200);
    });

    it("should return an array from GET /api/rockets", async () => {
      // Given a remote client
      // When GET /api/rockets is called
      const response = await fetch(`${BASE_URL}/api/rockets`);
      const body = await response.json();

      // Then the response body should be an array
      expect(Array.isArray(body)).toBe(true);
    });

    it("should include created rockets in GET /api/rockets response", async () => {
      // Given a rocket has been created
      const rocketData = {
        finSize: 7,
        finCount: 4,
        fuelAmount: 40,
        noseCone: "pointed" as const,
        bodyDiameter: 5,
        parachuteSize: 25,
      };

      const createResponse = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(rocketData),
      });
      const createdRocket = await createResponse.json();

      // When GET /api/rockets is called
      const listResponse = await fetch(`${BASE_URL}/api/rockets`);
      const rockets = await listResponse.json();

      // Then the created rocket should appear in the list
      const foundRocket = rockets.find((r: { id: string }) => r.id === createdRocket.id);
      expect(foundRocket).toBeDefined();
      expect(foundRocket.finSize).toBe(rocketData.finSize);
    });
  });

  describe("Boundary value tests for rocket data", () => {
    it("should accept rocket with finSize at minimum boundary (1)", async () => {
      const rocketData = { ...validRocket, finSize: 1 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with finSize at maximum boundary (10)", async () => {
      const rocketData = { ...validRocket, finSize: 10 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with fuelAmount at minimum boundary (10)", async () => {
      const rocketData = { ...validRocket, fuelAmount: 10 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with fuelAmount at maximum boundary (50)", async () => {
      const rocketData = { ...validRocket, fuelAmount: 50 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with bodyDiameter at minimum boundary (2)", async () => {
      const rocketData = { ...validRocket, bodyDiameter: 2 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with bodyDiameter at maximum boundary (5)", async () => {
      const rocketData = { ...validRocket, bodyDiameter: 5 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with parachuteSize at minimum boundary (10)", async () => {
      const rocketData = { ...validRocket, parachuteSize: 10 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with parachuteSize at maximum boundary (30)", async () => {
      const rocketData = { ...validRocket, parachuteSize: 30 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with finCount of 3", async () => {
      const rocketData = { ...validRocket, finCount: 3 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with finCount of 4", async () => {
      const rocketData = { ...validRocket, finCount: 4 };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with noseCone 'pointed'", async () => {
      const rocketData = { ...validRocket, noseCone: "pointed" };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });

    it("should accept rocket with noseCone 'rounded'", async () => {
      const rocketData = { ...validRocket, noseCone: "rounded" };
      const response = await fetch(`${BASE_URL}/api/rockets`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rocketData),
      });
      expect(response.status).toBe(201);
    });
  });
});

describe("HTTP Response Headers", () => {
  it("should return JSON content-type for health endpoint", async () => {
    const response = await fetch(`${BASE_URL}/api/health`);
    const contentType = response.headers.get("Content-Type");

    expect(contentType).not.toBeNull();
    expect(contentType).toContain("application/json");
  });

  it("should return JSON content-type for rockets endpoint", async () => {
    const response = await fetch(`${BASE_URL}/api/rockets`);
    const contentType = response.headers.get("Content-Type");

    expect(contentType).not.toBeNull();
    expect(contentType).toContain("application/json");
  });
});
