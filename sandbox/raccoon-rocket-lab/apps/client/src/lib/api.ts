import type { FlightResult, RocketDesign, RocketDesignInput } from "@raccoon-rocket-lab/shared";

const baseUrl = import.meta.env.VITE_API_URL || "";

export async function saveRocketDesign(design: RocketDesignInput): Promise<RocketDesign> {
  const res = await fetch(`${baseUrl}/api/rockets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(design),
  });
  if (!res.ok) {
    throw new Error("Failed to save rocket design");
  }
  return res.json();
}

export async function logFlightResult(result: Omit<FlightResult, "id">): Promise<FlightResult> {
  const res = await fetch(`${baseUrl}/api/flights`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(result),
  });
  if (!res.ok) {
    throw new Error("Failed to log flight result");
  }
  return res.json();
}

export interface LeaderboardEntry {
  flightId: string;
  score: number;
  maxAltitude: number;
  success: boolean;
  launchDate: string;
  rocketName: string | null;
}

export async function getLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
  const res = await fetch(`${baseUrl}/api/leaderboard?limit=${limit}`);
  if (!res.ok) {
    throw new Error("Failed to fetch leaderboard");
  }
  return res.json();
}

export async function resetLeaderboard(): Promise<void> {
  const res = await fetch(`${baseUrl}/api/leaderboard`, { method: "DELETE" });
  if (!res.ok) {
    throw new Error("Failed to reset leaderboard");
  }
}
