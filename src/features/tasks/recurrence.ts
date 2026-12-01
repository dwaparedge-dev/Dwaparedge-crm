import { addDays, addMonths, format, getDay, getDaysInMonth, parseISO, setDate } from "date-fns";

export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";
export type RecurrenceSpawnMode = "on_schedule" | "after_completion";

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  intervalCount: number;
  /** 0 = Sunday .. 6 = Saturday. Used when frequency === "weekly". */
  weekdays: number[] | null;
  /** 1..31. Used when frequency === "monthly". */
  monthDay: number | null;
  startDate: string;
  endDate: string | null;
  maxOccurrences: number | null;
  occurrencesCreated: number;
}

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

const fmt = (d: Date): string => format(d, "yyyy-MM-dd");

function clampMonthDay(year: number, monthIndex0: number, desiredDay: number): Date {
  const first = new Date(year, monthIndex0, 1);
  const maxDay = getDaysInMonth(first);
  return setDate(first, Math.min(desiredDay, maxDay));
}

function withinLimits(candidate: string, rule: Pick<RecurrenceRule, "endDate" | "maxOccurrences" | "occurrencesCreated">): string | null {
  if (rule.endDate && candidate > rule.endDate) return null;
  if (rule.maxOccurrences !== null && rule.occurrencesCreated >= rule.maxOccurrences) return null;
  return candidate;
}

/**
 * Computes the first run date on or after `startDate`.
 * For weekly rules with `weekdays`, finds the earliest matching weekday >= `startDate`.
 */
export function computeFirstRunDate(rule: RecurrenceRule): string | null {
  if (rule.maxOccurrences !== null && rule.occurrencesCreated >= rule.maxOccurrences) return null;
  if (rule.frequency === "weekly" && rule.weekdays && rule.weekdays.length > 0) {
    const sorted = [...new Set(rule.weekdays)].sort((a, b) => a - b);
    const start = parseISO(rule.startDate);
    const startDow = getDay(start);
    const sameWeek = sorted.find((w) => w >= startDow);
    const candidate = sameWeek !== undefined
      ? fmt(addDays(start, sameWeek - startDow))
      : fmt(addDays(start, (7 - startDow) + sorted[0]! + (rule.intervalCount - 1) * 7));
    return withinLimits(candidate, rule);
  }
  return withinLimits(rule.startDate, rule);
}

/**
 * Computes the next run date strictly after `afterDate` (`YYYY-MM-DD`), or `null` if the series has ended.
 */
export function computeNextRunDate(rule: RecurrenceRule, afterDate: string): string | null {
  if (rule.maxOccurrences !== null && rule.occurrencesCreated >= rule.maxOccurrences) return null;
  const base = parseISO(afterDate);
  const n = Math.max(1, rule.intervalCount);

  let candidate: string;
  switch (rule.frequency) {
    case "daily": {
      candidate = fmt(addDays(base, n));
      break;
    }
    case "weekly": {
      const days = rule.weekdays && rule.weekdays.length > 0
        ? [...new Set(rule.weekdays)].sort((a, b) => a - b)
        : [getDay(base)];
      const dow = getDay(base);
      const laterInWeek = days.find((w) => w > dow);
      if (laterInWeek !== undefined) {
        candidate = fmt(addDays(base, laterInWeek - dow));
      } else {
        // Jump to Sunday of next week + (n - 1) weeks, then pick earliest weekday.
        const daysToNextWeekStart = 7 - dow;
        candidate = fmt(addDays(base, daysToNextWeekStart + (n - 1) * 7 + days[0]!));
      }
      break;
    }
    case "monthly": {
      const desiredDay = rule.monthDay ?? parseISO(rule.startDate).getDate();
      const target = addMonths(new Date(base.getFullYear(), base.getMonth(), 1), n);
      candidate = fmt(clampMonthDay(target.getFullYear(), target.getMonth(), desiredDay));
      break;
    }
    case "yearly": {
      const start = parseISO(rule.startDate);
      const targetYear = base.getFullYear() + n;
      candidate = fmt(clampMonthDay(targetYear, start.getMonth(), start.getDate()));
      break;
    }
  }

  return withinLimits(candidate, rule);
}

function ordinal(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

/** Human-readable summary for task badges and detail panels. */
export function formatRecurrenceSummary(rule: Pick<RecurrenceRule, "frequency" | "intervalCount" | "weekdays" | "monthDay">): string {
  const n = rule.intervalCount;
  switch (rule.frequency) {
    case "daily":
      return n === 1 ? "Every day" : `Every ${n} days`;
    case "weekly": {
      const base = n === 1 ? "Every week" : `Every ${n} weeks`;
      if (!rule.weekdays || rule.weekdays.length === 0) return base;
      const names = [...new Set(rule.weekdays)].sort((a, b) => a - b).map((d) => WEEKDAY_NAMES[d]).filter(Boolean);
      return names.length ? `${base} on ${names.join(", ")}` : base;
    }
    case "monthly": {
      const base = n === 1 ? "Every month" : `Every ${n} months`;
      return rule.monthDay ? `${base} on the ${ordinal(rule.monthDay)}` : base;
    }
    case "yearly":
      return n === 1 ? "Every year" : `Every ${n} years`;
  }
}
