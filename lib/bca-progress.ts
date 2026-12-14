/**
 * BCA programme timeline. Pure functions with no React, so they can be unit-tested.
 *
 * Measures *time elapsed* in the programme calendar, not academic credit.
 * Dates are calendar months (September 2026 → September 2030), anchored to the 1st of the
 * month in UTC so the result does not depend on the visitor's time zone or DST.
 */

export type YearMonth = { year: number; month: number }; // month: 1–12
export type Phase = "before" | "during" | "after";
export type YearStatus = "past" | "current" | "upcoming";

export type AcademicYear = {
  index: number; // 0-based
  label: string; // "Year 1"
  start: Date;
  end: Date;
  status: YearStatus;
  /** Share of this academic year's calendar elapsed, 0–100. */
  percent: number;
};

export type BcaProgress = {
  phase: Phase;
  /** Share of the full programme calendar elapsed, clamped to 0–100. */
  percent: number;
  start: Date;
  end: Date;
  totalDays: number;
  /** Whole days elapsed since the start, clamped to [0, totalDays]. */
  daysElapsed: number;
  /** Whole days until the start (only meaningful before it begins). */
  daysUntilStart: number;
  /** Whole days until the expected end (0 once reached). */
  daysRemaining: number;
  /** 0-based index of the academic year in progress, or -1 outside the programme. */
  currentYearIndex: number;
  years: AcademicYear[];
};

const DAY = 86_400_000;

export const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v));

export function monthStart({ year, month }: YearMonth): Date {
  if (!Number.isInteger(month) || month < 1 || month > 12) throw new RangeError(`Invalid month: ${month}`);
  return new Date(Date.UTC(year, month - 1, 1));
}

export function getBcaProgress(now: Date, startYM: YearMonth, endYM: YearMonth): BcaProgress {
  const start = monthStart(startYM);
  const end = monthStart(endYM);
  const span = end.getTime() - start.getTime();
  if (span <= 0) throw new RangeError("End must be after start");

  const t = now.getTime();
  const phase: Phase = t < start.getTime() ? "before" : t >= end.getTime() ? "after" : "during";
  const percent = clamp(((t - start.getTime()) / span) * 100);
  const totalDays = Math.round(span / DAY);
  const daysElapsed = Math.max(0, Math.min(totalDays, Math.floor((t - start.getTime()) / DAY)));
  const daysUntilStart = Math.max(0, Math.ceil((start.getTime() - t) / DAY));
  const daysRemaining = Math.max(0, Math.ceil((end.getTime() - t) / DAY));

  const yearCount = Math.max(1, endYM.year - startYM.year);
  const years: AcademicYear[] = [];
  let currentYearIndex = -1;

  for (let i = 0; i < yearCount; i++) {
    const ys = monthStart({ year: startYM.year + i, month: startYM.month });
    const ye = i === yearCount - 1 ? end : monthStart({ year: startYM.year + i + 1, month: startYM.month });
    const status: YearStatus = t >= ye.getTime() ? "past" : t >= ys.getTime() ? "current" : "upcoming";
    if (status === "current") currentYearIndex = i;
    years.push({
      index: i,
      label: `Year ${i + 1}`,
      start: ys,
      end: ye,
      status,
      percent: clamp(((t - ys.getTime()) / (ye.getTime() - ys.getTime())) * 100),
    });
  }

  return { phase, percent, start, end, totalDays, daysElapsed, daysUntilStart, daysRemaining, currentYearIndex, years };
}

const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
export const formatMonth = (d: Date) => monthFmt.format(d);
