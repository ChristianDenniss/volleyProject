import type { Metadata } from "next";
import { publicSite } from "@server/trpc/server";
import { MATCH_STATUSES } from "@db/schema";
import { activeScheduleRange, resolveScheduleRange } from "@/lib/schedule-dates";
import { numberParam, stringParam, type SearchParams } from "@/lib/search-params";
import { PageHeader } from "@components/site/page-header";
import { SchedulesBoard } from "@components/site/schedules-board";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Schedules",
  description: "Upcoming and completed matches for the selected region.",
};

function matchStatus(value: string | undefined): (typeof MATCH_STATUSES)[number] | undefined {
  return MATCH_STATUSES.find((entry) => entry === value);
}

export default async function SchedulesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { query, trpc } = publicSite(params);

  const seasonId = numberParam(params, "season");
  const status = matchStatus(stringParam(params, "status"));
  const scope = { ...query, ...(seasonId === undefined ? {} : { seasonId }) };

  const [allSeasons, filters] = await Promise.all([
    trpc.seasons.list(query),
    trpc.games.scheduleFilters(scope),
  ]);

  const { from: dateFrom, to: dateTo } = resolveScheduleRange(
    stringParam(params, "from"),
    stringParam(params, "to"),
    activeScheduleRange(filters.days),
  );

  const page = await trpc.games.schedulePage({
    ...scope,
    ...(status === undefined ? {} : { status }),
    dateFrom,
    dateTo,
    search: stringParam(params, "q"),
    round: stringParam(params, "round"),
  });

  return (
    <div className="font-display">
      <PageHeader
        eyebrow="Fixtures"
        title="Schedules"
        description="Matches in the selected region for the chosen date range, grouped by day."
      />

      <SchedulesBoard
        days={page.rows.map((day) => ({
          date: day.date,
          matches: day.matches.map((match) => ({
            id: match.id,
            matchNumber: match.matchNumber,
            round: match.round,
            status: match.status,
            region: match.region,
            date: match.date,
            team1Name: match.team1Name ?? null,
            team2Name: match.team2Name ?? null,
            team1LogoUrl: match.team1LogoUrl ?? null,
            team2LogoUrl: match.team2LogoUrl ?? null,
            team1Score: match.team1Score ?? null,
            team2Score: match.team2Score ?? null,
            setScores: [
              match.set1Score ?? null,
              match.set2Score ?? null,
              match.set3Score ?? null,
              match.set4Score ?? null,
              match.set5Score ?? null,
            ],
          })),
        }))}
        seasons={allSeasons.map((entry) => ({ id: entry.id, seasonNumber: entry.seasonNumber }))}
        statuses={filters.statuses}
        rounds={filters.rounds}
        dateFrom={dateFrom}
        dateTo={dateTo}
      />
    </div>
  );
}
