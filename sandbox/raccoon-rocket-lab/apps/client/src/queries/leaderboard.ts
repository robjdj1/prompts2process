import { queryOptions } from "@tanstack/react-query";
import { getLeaderboard, resetLeaderboard } from "../lib/api";

export const leaderboardQueries = {
  top: (limit: number = 10) =>
    queryOptions({
      queryKey: ["leaderboard", { limit }],
      queryFn: () => getLeaderboard(limit),
    }),
};

export const leaderboardMutations = {
  reset: () => ({
    mutationFn: resetLeaderboard,
  }),
};
