"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { SiteLink as Link } from "./site-link";
import { UrlClearFilters, UrlDateRange, UrlFilterSelect, UrlSearchBar } from "./url-controls";

export interface ScheduleMatch {
  id: number;
  matchNumber: string;
  round: string;
  status: string;
  region: string;
  date: string;
  team1Name: string | null;
  team2Name: string | null;
  team1LogoUrl: string | null;
  team2LogoUrl: string | null;
  team1Score: number | null;
  team2Score: number | null;
  setScores: (string | null)[];
}

export interface ScheduleDayView {
  date: string;
  matches: ScheduleMatch[];
}

const FILTER_KEYS = ["q", "season", "status", "round", "from", "to"];

// The match date is a plain YYYY-MM-DD string, which Date parses as UTC midnight.
// Formatting it in the viewer's zone would shift it a day west of UTC and disagree
// with the server render, so pin the calendar to UTC.
function longDate(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
}

function MatchCard({ match }: { match: ScheduleMatch }) {
  const scheduled = match.status !== "completed";
  const team1Wins = (match.team1Score ?? 0) > (match.team2Score ?? 0);
  const team2Wins = (match.team2Score ?? 0) > (match.team1Score ?? 0);
  const sets = match.setScores.filter(Boolean);
  const teams = [
    {
      name: match.team1Name,
      logo: match.team1LogoUrl,
      score: match.team1Score,
      winning: team1Wins,
    },
    {
      name: match.team2Name,
      logo: match.team2LogoUrl,
      score: match.team2Score,
      winning: team2Wins,
    },
  ] as const;

  return (
    <article className="overflow-hidden rounded-xs border border-rvl-line bg-rvl-ground">
      <div className="flex items-center gap-2 border-b border-rvl-line px-4 py-3 sm:gap-3 sm:px-5">
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[0.95rem] font-semibold">{match.matchNumber}</span>
          <span className="block truncate font-mono text-[0.64rem] uppercase tracking-[0.14em] text-rvl-dim">
            {match.round} · {match.region}
          </span>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-xs border px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-[0.14em] sm:px-2.5 sm:py-1 sm:text-[0.6rem] sm:tracking-[0.16em]",
            scheduled ? "border-rvl-line text-rvl-mint" : "border-rvl-line text-rvl-dim",
          )}
        >
          {match.status}
        </span>
        <Link
          href={`/games/${match.id}`}
          aria-label={`Open game page for ${match.matchNumber}`}
          className="inline-flex size-8 shrink-0 items-center justify-center border border-rvl-line text-rvl-dim no-underline transition-colors hover:border-rvl-accent-soft hover:text-rvl-accent sm:size-9"
        >
          <ArrowUpRight className="size-3.5 sm:size-4" strokeWidth={2.25} />
        </Link>
      </div>

      <div>
        {teams.map((team, index) => (
          <div
            key={index}
            className={cn(
              "flex items-center justify-between gap-4 border-b border-rvl-line px-4 py-2.5 last:border-b-0 sm:px-5",
              team.winning && "bg-rvl-panel",
            )}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {team.logo ? (
                <img
                  src={team.logo}
                  alt=""
                  className="size-8 shrink-0 rounded-xs border border-rvl-line object-cover"
                />
              ) : null}
              <span
                className={cn(
                  "truncate text-[1.02rem]",
                  team.winning ? "font-bold" : "text-rvl-ink-2",
                )}
              >
                {team.name ?? "TBD"}
              </span>
            </div>
            <span
              className={cn(
                "font-mono text-[1.25rem] font-bold tabular-nums",
                team.winning ? "text-rvl-accent" : "text-rvl-dim",
              )}
            >
              {scheduled ? "–" : (team.score ?? 0)}
            </span>
          </div>
        ))}
      </div>

      {sets.length > 0 ? (
        <div className="border-t border-rvl-line px-4 py-2.5 font-mono text-[0.68rem] tracking-[0.08em] text-rvl-dim sm:px-5">
          {sets.join(" · ")}
        </div>
      ) : null}
    </article>
  );
}

export function SchedulesBoard({
  days,
  seasons,
  statuses,
  rounds,
  dateFrom,
  dateTo,
}: {
  days: ScheduleDayView[];
  seasons: { id: number; seasonNumber: number }[];
  statuses: string[];
  rounds: string[];
  dateFrom: string;
  dateTo: string;
}) {
  const [expandedDays, setExpandedDays] = useState<Set<string>>(() => new Set());

  const toggleDay = (date: string) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  };

  return (
    <>
      <div className="flex flex-col gap-6 border-b border-rvl-line px-5 py-7 sm:px-8 xl:px-14">
        <div className="flex flex-wrap items-end gap-5">
          <UrlFilterSelect
            id="schedule-season"
            label="Season"
            paramKey="season"
            options={[
              { value: "", label: "All seasons" },
              ...seasons.map((season) => ({
                value: String(season.id),
                label: `Season ${season.seasonNumber}`,
              })),
            ]}
          />

          <UrlFilterSelect
            id="schedule-status"
            label="Status"
            paramKey="status"
            options={[
              { value: "", label: "All statuses" },
              ...statuses.map((value) => ({ value, label: value })),
            ]}
          />

          <UrlFilterSelect
            id="schedule-round"
            label="Round"
            paramKey="round"
            options={[
              { value: "", label: "All rounds" },
              ...rounds.map((value) => ({ value, label: value })),
            ]}
          />

          <UrlDateRange id="schedule" from={dateFrom} to={dateTo} />

          <UrlClearFilters keys={FILTER_KEYS} />
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <UrlSearchBar
            className="max-w-[380px]"
            placeholder="Search matches, teams, match numbers"
          />
          <p className="m-0 self-center font-mono text-[0.68rem] uppercase tracking-[0.14em] text-rvl-dim">
            Showing {dateFrom} – {dateTo}
          </p>
        </div>
      </div>

      {days.length === 0 ? (
        <div className="px-5 py-20 text-center font-mono text-[0.78rem] uppercase tracking-[0.14em] text-rvl-dim sm:px-8 xl:px-14">
          No matches match those filters.
        </div>
      ) : (
        <div className="flex flex-col gap-6 px-5 py-12 sm:px-8 xl:px-14">
          {days.map(({ date, matches: entries }) => {
            const expanded = expandedDays.has(date);

            return (
              <section
                key={date}
                className="overflow-hidden rounded-xs border border-rvl-line"
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => toggleDay(date)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 border-none bg-transparent px-5 py-4 text-left text-rvl-ink transition-colors hover:bg-rvl-panel"
                >
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-[1.15rem] font-semibold">{longDate(date)}</span>
                    <span className="font-mono text-[0.64rem] uppercase tracking-[0.18em] text-rvl-dim">
                      {entries.length} {entries.length === 1 ? "match" : "matches"}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-4 shrink-0 text-rvl-dim transition-transform duration-300",
                      !expanded && "-rotate-90",
                    )}
                  />
                </button>

                {expanded ? (
                  <div className="flex flex-col gap-2 bg-rvl-panel p-2.5">
                    {entries.map((match) => (
                      <MatchCard key={match.id} match={match} />
                    ))}
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
