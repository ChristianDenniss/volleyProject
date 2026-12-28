import { describe, expect, it } from "vitest";
import {
  activeScheduleRange,
  defaultScheduleRange,
  isDateInScheduleRange,
  MAX_SCHEDULE_RANGE_DAYS,
  normalizeScheduleRange,
  parseScheduleDayParam,
  resolveScheduleRange,
  shiftUtcDay,
} from "@/lib/schedule-dates";

describe("schedule-dates", () => {
  const fallback = defaultScheduleRange("2026-03-15");

  it("builds a fourteen-day default window around today", () => {
    expect(fallback).toEqual({ from: "2026-03-09", to: "2026-03-22" });
    expect(isDateInScheduleRange("2026-03-15", fallback.from, fallback.to)).toBe(true);
    expect(isDateInScheduleRange("2026-03-08", fallback.from, fallback.to)).toBe(false);
  });

  it("rejects malformed and impossible days", () => {
    expect(parseScheduleDayParam("2026-02-28")).toBe("2026-02-28");
    expect(parseScheduleDayParam("2026-02-31")).toBeUndefined();
    expect(parseScheduleDayParam("March 1")).toBeUndefined();
  });

  it("normalizes reversed ranges, caps long ones, and fills missing params", () => {
    expect(normalizeScheduleRange("2026-04-01", "2026-03-01")).toEqual({
      from: "2026-03-01",
      to: "2026-04-01",
    });
    expect(normalizeScheduleRange("1970-01-01", "2026-03-01")).toEqual({
      from: "1970-01-01",
      to: shiftUtcDay("1970-01-01", MAX_SCHEDULE_RANGE_DAYS - 1),
    });
    expect(resolveScheduleRange(undefined, undefined, fallback)).toEqual(fallback);
    expect(resolveScheduleRange(undefined, "2026-04-01", fallback)).toEqual({
      from: "2026-03-09",
      to: "2026-04-01",
    });
    expect(resolveScheduleRange("2026-05-01", undefined, fallback)).toEqual({
      from: "2026-05-01",
      to: "2026-05-14",
    });
    expect(resolveScheduleRange(undefined, "2026-01-20", fallback)).toEqual({
      from: "2026-01-07",
      to: "2026-01-20",
    });
  });

  it("falls back to the nearest matches when nothing is scheduled around today", () => {
    expect(activeScheduleRange([], "2026-03-15")).toEqual(fallback);
    expect(activeScheduleRange(["2026-01-01", "2026-03-10"], "2026-03-15")).toEqual(fallback);
    expect(activeScheduleRange(["2026-01-10", "2026-03-01"], "2026-12-27")).toEqual({
      from: "2026-02-16",
      to: "2026-03-01",
    });
    expect(activeScheduleRange(["2026-01-10", "2026-05-01"], "2026-03-15")).toEqual({
      from: "2026-05-01",
      to: "2026-05-14",
    });
  });
});
