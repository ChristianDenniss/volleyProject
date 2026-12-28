export const DEFAULT_TEAM_PLACEMENT = "Didnt make playoffs";

/** Canonical season-end labels (best → rest). */
export const TEAM_PLACEMENTS = [
  "Champions",
  "2nd Place",
  "3rd Place",
  "Top 4",
  "Top 8",
  "Top 12",
  "Top 16",
  "Didnt make playoffs",
] as const;

export type TeamPlacement = (typeof TEAM_PLACEMENTS)[number];

const PLACEMENT_SET = new Set<string>(TEAM_PLACEMENTS);

const DIVISION_SUFFIX = /\s*\([Dd]\d\)$/;

/** Strips an optional division tag; does not rename legacy bracket labels. */
export function normalizePlacementLabel(placement: string | null): string {
  return (placement ?? "").replace(DIVISION_SUFFIX, "").trim();
}

export function parseTeamPlacement(placement: string | null): TeamPlacement | null {
  const label = normalizePlacementLabel(placement);
  if (label === "" || !PLACEMENT_SET.has(label)) return null;
  return label as TeamPlacement;
}

/** Lower rank is better (used as tie-breaker in standings). Unknown labels sort last. */
export function placementRank(placement: string | null): number {
  const parsed = parseTeamPlacement(placement);
  if (parsed === null) return TEAM_PLACEMENTS.length;
  return TEAM_PLACEMENTS.indexOf(parsed);
}

export function isPodiumPlacement(placement: string): boolean {
  const parsed = parseTeamPlacement(placement);
  return parsed === "Champions" || parsed === "2nd Place" || parsed === "3rd Place";
}

export function isChampionshipPlacement(placement: string): boolean {
  return parseTeamPlacement(placement) === "Champions";
}

export function placementHallOfFamePoints(placement: string): number {
  switch (parseTeamPlacement(placement)) {
    case "Champions":
      return 20;
    case "2nd Place":
      return 15;
    case "3rd Place":
      return 10;
    case "Top 4":
      return 5;
    case "Top 8":
      return 3;
    case "Top 12":
      return 2;
    case "Top 16":
      return 1;
    default:
      return 0;
  }
}
