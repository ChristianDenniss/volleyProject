const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const WINDOW_DAYS = 14;
export const MAX_SCHEDULE_RANGE_DAYS = 120;

export interface ScheduleRange {
  from: string;
  to: string;
}

export function utcTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function shiftUtcDay(day: string, delta: number) {
  const date = new Date(`${day}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return day;
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
}

export function defaultScheduleRange(today = utcTodayIso()): ScheduleRange {
  return {
    from: shiftUtcDay(today, -6),
    to: shiftUtcDay(today, 7),
  };
}

export function parseScheduleDayParam(value: string | undefined): string | undefined {
  if (value === undefined || !ISO_DAY.test(value)) return undefined;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    return undefined;
  }
  return value;
}

export function normalizeScheduleRange(from: string, to: string): ScheduleRange {
  const [start, end] = from <= to ? [from, to] : [to, from];
  const limit = shiftUtcDay(start, MAX_SCHEDULE_RANGE_DAYS - 1);
  return { from: start, to: end > limit ? limit : end };
}

export function isDateInScheduleRange(date: string, from: string, to: string) {
  const key = date.slice(0, 10);
  return key >= from && key <= to;
}

export function activeScheduleRange(
  matchDays: readonly string[],
  today = utcTodayIso(),
): ScheduleRange {
  const current = defaultScheduleRange(today);
  const days = matchDays
    .map((day) => parseScheduleDayParam(day.slice(0, 10)))
    .filter((day): day is string => day !== undefined)
    .sort();
  if (days.length === 0) return current;
  if (days.some((day) => isDateInScheduleRange(day, current.from, current.to))) return current;

  const upcoming = days.find((day) => day > current.to);
  if (upcoming !== undefined) {
    return { from: upcoming, to: shiftUtcDay(upcoming, WINDOW_DAYS - 1) };
  }
  const latest = days[days.length - 1] ?? today;
  return { from: shiftUtcDay(latest, -(WINDOW_DAYS - 1)), to: latest };
}

export function resolveScheduleRange(
  fromParam: string | undefined,
  toParam: string | undefined,
  fallback: ScheduleRange = defaultScheduleRange(),
): ScheduleRange {
  const from = parseScheduleDayParam(fromParam);
  const to = parseScheduleDayParam(toParam);
  if (from === undefined && to === undefined) return fallback;
  if (to === undefined && from !== undefined) {
    return normalizeScheduleRange(
      from,
      from <= fallback.to ? fallback.to : shiftUtcDay(from, WINDOW_DAYS - 1),
    );
  }
  if (from === undefined && to !== undefined) {
    return normalizeScheduleRange(
      to >= fallback.from ? fallback.from : shiftUtcDay(to, -(WINDOW_DAYS - 1)),
      to,
    );
  }
  return normalizeScheduleRange(from ?? fallback.from, to ?? fallback.to);
}
