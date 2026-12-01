import { describe, expect, it } from "vitest";
import { computeFirstRunDate, computeNextRunDate, formatRecurrenceSummary, type RecurrenceRule } from "../src/features/tasks/recurrence";

const baseRule = (overrides: Partial<RecurrenceRule> = {}): RecurrenceRule => ({
  frequency: "weekly",
  intervalCount: 1,
  weekdays: [1], // Monday
  monthDay: null,
  startDate: "2026-12-07", // Monday
  endDate: null,
  maxOccurrences: null,
  occurrencesCreated: 0,
  ...overrides,
});

describe("computeFirstRunDate", () => {
  it("returns startDate when it matches a selected weekday", () => {
    expect(computeFirstRunDate(baseRule({ startDate: "2026-12-07", weekdays: [1, 3] }))).toBe("2026-12-07");
  });

  it("advances to the next matching weekday when startDate does not match", () => {
    // 2026-12-01 is Tuesday (2); next selected is Wednesday (3)
    expect(computeFirstRunDate(baseRule({ startDate: "2026-12-01", weekdays: [3, 5] }))).toBe("2026-12-02");
  });

  it("wraps to next week with intervalCount when no weekday remains in start week", () => {
    // 2026-12-04 is Friday (5); only Monday (1) selected, every 2 weeks
    expect(computeFirstRunDate(baseRule({ startDate: "2026-12-04", weekdays: [1], intervalCount: 2 }))).toBe("2026-12-14");
  });
});

describe("computeNextRunDate", () => {
  it("computes daily intervals", () => {
    const r = baseRule({ frequency: "daily", intervalCount: 3, weekdays: null, startDate: "2026-12-01" });
    expect(computeNextRunDate(r, "2026-12-01")).toBe("2026-12-04");
  });

  it("computes multi-day weekly wrap-around", () => {
    const r = baseRule({ frequency: "weekly", intervalCount: 1, weekdays: [1, 3, 5], startDate: "2026-12-07" });
    expect(computeNextRunDate(r, "2026-12-07")).toBe("2026-12-09"); // Mon -> Wed
    expect(computeNextRunDate(r, "2026-12-09")).toBe("2026-12-11"); // Wed -> Fri
    expect(computeNextRunDate(r, "2026-12-11")).toBe("2026-12-14"); // Fri -> next Mon
  });

  it("clamps monthly 31st to month end and restores 31st on 31-day months", () => {
    const r = baseRule({ frequency: "monthly", intervalCount: 1, weekdays: null, monthDay: 31, startDate: "2026-01-31" });
    expect(computeNextRunDate(r, "2026-01-31")).toBe("2026-02-28");
    expect(computeNextRunDate(r, "2026-02-28")).toBe("2026-03-31");
    expect(computeNextRunDate(r, "2026-03-31")).toBe("2026-04-30");
  });

  it("handles leap-year Feb 29 yearly recurrence", () => {
    const r = baseRule({ frequency: "yearly", intervalCount: 1, weekdays: null, startDate: "2024-02-29" });
    expect(computeNextRunDate(r, "2024-02-29")).toBe("2025-02-28");
  });

  it("returns null past endDate or maxOccurrences", () => {
    expect(computeNextRunDate(baseRule({ endDate: "2026-12-10" }), "2026-12-07")).toBeNull();
    expect(computeNextRunDate(baseRule({ maxOccurrences: 2, occurrencesCreated: 2 }), "2026-12-07")).toBeNull();
  });
});

describe("formatRecurrenceSummary", () => {
  it("formats readable labels", () => {
    expect(formatRecurrenceSummary({ frequency: "daily", intervalCount: 1, weekdays: null, monthDay: null })).toBe("Every day");
    expect(formatRecurrenceSummary({ frequency: "weekly", intervalCount: 2, weekdays: [1, 5], monthDay: null })).toBe("Every 2 weeks on Mon, Fri");
    expect(formatRecurrenceSummary({ frequency: "monthly", intervalCount: 1, weekdays: null, monthDay: 15 })).toBe("Every month on the 15th");
  });
});
