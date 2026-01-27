import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Leaderboard } from "../../../src/components/Leaderboard";
import * as api from "../../../src/lib/api";

vi.mock("../../../src/lib/api", () => ({
  getLeaderboard: vi.fn(),
  resetLeaderboard: vi.fn(),
}));

const mockGetLeaderboard = vi.mocked(api.getLeaderboard);
const mockResetLeaderboard = vi.mocked(api.resetLeaderboard);

let entryCounter = 0;
const createEntry = (overrides = {}) => {
  entryCounter++;
  return {
    flightId: `test-flight-${entryCounter}`,
    rocketName: `Rocket ${entryCounter}`,
    score: 80 + entryCounter,
    maxAltitude: 100 + entryCounter * 10,
    success: true,
    launchDate: new Date().toISOString(),
    ...overrides,
  };
};

let queryClient: QueryClient;

const renderWithQuery = (ui: React.ReactElement) => {
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
};

beforeEach(() => {
  entryCounter = 0;
  queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Leaderboard clear button", () => {
  it("requests user confirmation before clearing", async () => {
    mockGetLeaderboard.mockResolvedValue([createEntry()]);
    vi.spyOn(window, "confirm").mockReturnValue(false);

    renderWithQuery(<Leaderboard />);

    const button = await screen.findByRole("button", { name: /clear leaderboard/i });
    fireEvent.click(button);

    expect(window.confirm).toHaveBeenCalled();
  });

  it("preserves data when user cancels confirmation", async () => {
    mockGetLeaderboard.mockResolvedValue([createEntry()]);
    vi.spyOn(window, "confirm").mockReturnValue(false);

    renderWithQuery(<Leaderboard />);

    const button = await screen.findByRole("button", { name: /clear leaderboard/i });
    fireEvent.click(button);

    expect(mockResetLeaderboard).not.toHaveBeenCalled();
    expect(screen.getByText("Rocket 1")).toBeInTheDocument();
  });

  it("clears leaderboard and shows empty state when user confirms", async () => {
    const entries = [createEntry()];
    mockGetLeaderboard.mockResolvedValueOnce(entries).mockResolvedValueOnce([]);
    mockResetLeaderboard.mockResolvedValue(undefined);
    vi.spyOn(window, "confirm").mockReturnValue(true);

    renderWithQuery(<Leaderboard />);

    expect(await screen.findByText("Rocket 1")).toBeInTheDocument();

    const button = screen.getByRole("button", { name: /clear leaderboard/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockResetLeaderboard).toHaveBeenCalledTimes(1);
    });

    await waitFor(() => {
      expect(screen.getByText(/no flights yet/i)).toBeInTheDocument();
    });
  });
});
