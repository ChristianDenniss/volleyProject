import { Suspense } from "react";
import type { Metadata } from "next";
import { publicSite } from "@server/trpc/server";
import { StatsLeaderboard } from "@components/site/stats-leaderboard";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Stat leaders",
  description: "Career and per-season statistical leaders across the Roblox Volleyball League.",
};

export default async function StatsPage() {
  const { trpc } = publicSite();
  const allSeasons = await trpc.seasons.list({});

  return (
    <div className="font-display">
      <Suspense>
        <StatsLeaderboard
          seasons={allSeasons.map((entry) => ({
            id: entry.id,
            seasonNumber: entry.seasonNumber,
          }))}
        />
      </Suspense>
    </div>
  );
}
