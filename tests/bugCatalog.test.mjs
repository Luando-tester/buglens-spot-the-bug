/**
 * Standalone verification tests for BugCatalog.ts logic (runs on Node 22.6+ / Node 24
 * directly with native TypeScript type-stripping, zero npm dependencies required).
 */

import test from "node:test";
import assert from "node:assert/strict";
import {
  BUG_CATALOG,
  computeRoundSummary,
  formatBugReportCardText,
  formatRoundSummaryText,
  generateRoundBugs,
} from "../Assets/Scripts/BugCatalog.ts";

test("BUG_CATALOG contains 12 complete QA defects across all 3 severities", () => {
  assert.equal(BUG_CATALOG.length, 12);
  const severities = new Set(BUG_CATALOG.map((b) => b.severity));
  assert.deepEqual(severities, new Set(["CRITICAL", "MAJOR", "MINOR"]));
  for (const bug of BUG_CATALOG) {
    assert.ok(bug.id.startsWith("QA-"));
    assert.ok(bug.title.length >= 10);
    assert.ok(bug.expected.length >= 15);
    assert.ok(bug.actual.length >= 15);
    assert.ok(bug.reproStep.startsWith("Repro:"));
  }
});

test("generateRoundBugs guarantees 5 unique bugs covering Critical, Major, and Minor", () => {
  const round1 = generateRoundBugs(1, 5, 2026);
  const round2 = generateRoundBugs(2, 5, 2026);

  assert.equal(round1.length, 5);
  const ids = new Set(round1.map((b) => b.spec.id));
  assert.equal(ids.size, 5);

  const severities = new Set(round1.map((b) => b.spec.severity));
  assert.ok(severities.has("CRITICAL"));
  assert.ok(severities.has("MAJOR"));
  assert.ok(severities.has("MINOR"));

  // Safe screen-space bounds
  for (const b of round1) {
    assert.ok(b.anchorX >= -0.7 && b.anchorX <= 0.7);
    assert.ok(b.anchorY >= -0.45 && b.anchorY <= 0.55);
    assert.equal(b.logged, false);
  }

  // Round 2 spawns a fresh arrangement
  assert.notDeepEqual(
    round1.map((b) => b.spec.id),
    round2.map((b) => b.spec.id),
  );
});

test("computeRoundSummary calculates honest accuracy, speed bonus, and QA grade", () => {
  const perfectFast = computeRoundSummary({
    roundNumber: 1,
    bugsFound: 5,
    totalBugs: 5,
    elapsedSec: 12.0,
    totalTaps: 5,
  });
  assert.equal(perfectFast.accuracyPct, 100);
  assert.equal(perfectFast.qaGrade, "Principal QA");
  assert.equal(perfectFast.score, 500 + 150 + 150);

  const missedTaps = computeRoundSummary({
    roundNumber: 1,
    bugsFound: 5,
    totalBugs: 5,
    elapsedSec: 25.0,
    totalTaps: 10,
  });
  assert.equal(missedTaps.accuracyPct, 50);
  assert.equal(missedTaps.qaGrade, "QA Engineer");
  assert.ok(missedTaps.score < perfectFast.score);
});

test("card and summary formatters include Severity, Expected, Actual, and Repro", () => {
  const card = formatBugReportCardText(BUG_CATALOG[0]);
  assert.match(card, /\[CRITICAL\]/);
  assert.match(card, /Expected:/);
  assert.match(card, /Actual:/);
  assert.match(card, /Repro:/);

  const summary = formatRoundSummaryText(
    computeRoundSummary({
      roundNumber: 1,
      bugsFound: 5,
      totalBugs: 5,
      elapsedSec: 14.2,
      totalTaps: 6,
    }),
  );
  assert.match(summary, /ROUND 1 CLEARED/);
  assert.match(summary, /Bugs Logged: 5\/5/);
  assert.match(summary, /Round 2/);
});
