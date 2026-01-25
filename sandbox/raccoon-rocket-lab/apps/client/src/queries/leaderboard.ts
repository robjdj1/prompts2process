import { queryOptions } from "@tanstack/react-query";
import { getLeaderboard } from "../lib/api";

export const leaderboardQueries = {
  top: (limit: number = 10) =>
    queryOptions({
      queryKey: ["leaderboard", { limit }],
      queryFn: () => getLeaderboard(limit),
    }),
};
