import { test } from "node:test";
import assert from "node:assert/strict";

import {
  addDays, canGoNext, isCurrentWeek, mondayOf, periodLabel, segmentShares, segmentSummary, shiftWeek, todayIso, trend,
} from "../../src/lib/trackingReport.ts";
import { SEGMENT_LABELS } from "../../src/lib/tracking.ts";

test("mondayOf : le lundi de la semaine, quel que soit le jour", () => {
  assert.equal(mondayOf("2026-12-07"), "2026-12-07"); // lundi
  assert.equal(mondayOf("2026-12-09"), "2026-12-07"); // mercredi
  assert.equal(mondayOf("2026-12-13"), "2026-12-07"); // dimanche : reste dans la même semaine
  assert.equal(mondayOf("2027-01-01"), "2026-12-28"); // à cheval sur deux années
});

test("addDays et shiftWeek : passent les fins de mois et d'année", () => {
  assert.equal(addDays("2026-12-30", 3), "2027-01-02");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftWeek("2026-12-09", -1), "2026-11-30");
  assert.equal(shiftWeek("2026-12-07", 1), "2026-12-14");
});

test("canGoNext : pas de semaine qui n'a pas commencé", () => {
  assert.equal(canGoNext("2026-11-30", "2026-12-07"), true); // la semaine du 7 a commencé
  assert.equal(canGoNext("2026-12-07", "2026-12-09"), false); // la suivante commence le 14
  assert.equal(canGoNext("2026-12-07", "2026-12-14"), true);
});

test("isCurrentWeek : seule la semaine qui contient aujourd'hui est partielle", () => {
  assert.equal(isCurrentWeek("2026-12-07", "2026-12-09"), true);
  assert.equal(isCurrentWeek("2026-12-07", "2026-12-13"), true);
  assert.equal(isCurrentWeek("2026-11-30", "2026-12-09"), false);
});

test("periodLabel : une ou deux années", () => {
  assert.equal(periodLabel("2026-11-30", "2026-12-06"), "30 nov. – 6 déc. 2026");
  assert.equal(periodLabel("2026-12-28", "2027-01-03"), "28 déc. 2026 – 3 janv. 2027");
  assert.equal(periodLabel("2026-12-06", "2026-12-06"), "6 déc. 2026");
});

test("todayIso : date locale sur deux chiffres", () => {
  assert.equal(todayIso(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("trend : hausse, baisse, stable", () => {
  assert.deepEqual(trend(8, 5), { delta: 3, direction: "up", label: "+3" });
  assert.deepEqual(trend(2, 6), { delta: -4, direction: "down", label: "−4" });
  assert.deepEqual(trend(4, 4), { delta: 0, direction: "same", label: "stable" });
});

test("segmentShares : ordre d'affichage, sans les situations vides", () => {
  const shares = segmentShares({ DROPPED: 1, ACTIVE: 2, NOT_STARTED: 1, COMPLETED: 0 }, 4);
  assert.deepEqual(shares.map((s) => s.segment), ["ACTIVE", "DROPPED", "NOT_STARTED"]);
  assert.deepEqual(shares.map((s) => s.percent), [50, 25, 25]);
  assert.deepEqual(segmentShares({}, 0), []);
  assert.equal(segmentSummary(shares, SEGMENT_LABELS), "2 actifs, 1 décrochés, 1 pas démarré");
});
