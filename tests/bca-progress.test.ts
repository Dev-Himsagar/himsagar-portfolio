import { test } from "node:test";
import assert from "node:assert/strict";
import { getBcaProgress } from "../lib/bca-progress.ts";

const S = { year: 2026, month: 9 };
const E = { year: 2030, month: 9 };
const at = (iso: string) => new Date(iso);

test("before the programme starts", () => {
  const p = getBcaProgress(at("2026-06-15T00:00:00Z"), S, E);
  assert.equal(p.phase, "before");
  assert.equal(p.percent, 0);
  assert.equal(p.currentYearIndex, -1);
  assert.equal(p.daysUntilStart, 78);
  assert.ok(p.years.every((y) => y.status === "upcoming"));
});

test("exact start is day 0 of year 1", () => {
  const p = getBcaProgress(at("2026-09-01T00:00:00Z"), S, E);
  assert.equal(p.phase, "during");
  assert.equal(p.percent, 0);
  assert.equal(p.currentYearIndex, 0);
  assert.equal(p.totalDays, 1461); // includes 29 Feb 2028
});

test("mid-December 2026 is early in year 1", () => {
  const p = getBcaProgress(at("2026-12-14T12:00:00Z"), S, E);
  assert.equal(p.currentYearIndex, 0);
  assert.equal(p.daysElapsed, 104);
  assert.ok(p.percent > 7 && p.percent < 7.3, `got ${p.percent}`);
  assert.deepEqual(p.years.map((y) => y.status), ["current", "upcoming", "upcoming", "upcoming"]);
});

test("academic years roll over in September, not January", () => {
  const jan = getBcaProgress(at("2028-01-10T00:00:00Z"), S, E);
  assert.equal(jan.currentYearIndex, 1); // still Year 2 (Sep 2027 – Sep 2028)
  const sep = getBcaProgress(at("2028-09-01T00:00:00Z"), S, E);
  assert.equal(sep.currentYearIndex, 2);
  assert.deepEqual(sep.years.map((y) => y.status), ["past", "past", "current", "upcoming"]);
});

test("halfway point", () => {
  const p = getBcaProgress(at("2028-09-01T00:00:00Z"), S, E);
  assert.ok(Math.abs(p.percent - 50) < 0.1, `got ${p.percent}`);
});

test("after the expected end is clamped to 100", () => {
  const p = getBcaProgress(at("2031-03-01T00:00:00Z"), S, E);
  assert.equal(p.phase, "after");
  assert.equal(p.percent, 100);
  assert.equal(p.currentYearIndex, -1);
  assert.equal(p.daysElapsed, p.totalDays);
  assert.equal(p.daysRemaining, 0);
  assert.ok(p.years.every((y) => y.status === "past"));
});
