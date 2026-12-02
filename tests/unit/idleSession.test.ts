import { test } from "node:test";
import assert from "node:assert/strict";

import {
  countdownLabel, idleState, KEEP_ALIVE_MS, SESSION_IDLE_MINUTES, SESSION_IDLE_MS, shouldKeepAlive, WARNING_LEAD_MS,
} from "../../src/lib/idleSession.ts";

const MIN = 60 * 1000;

test("la limite d'inactivité est de 15 minutes, comme sur le serveur", () => {
  assert.equal(SESSION_IDLE_MINUTES, 15);
  assert.equal(SESSION_IDLE_MS, 15 * MIN);
});

test("active, puis avertissement 2 minutes avant, puis expirée", () => {
  const t0 = 1_000_000;
  assert.deepEqual(idleState(t0, t0), { status: "active", remainingMs: 15 * MIN });
  assert.equal(idleState(t0 + 12 * MIN, t0).status, "active");
  assert.equal(idleState(t0 + 13 * MIN, t0).status, "warning");     // 2 minutes restantes
  assert.equal(idleState(t0 + 14 * MIN + 59_000, t0).status, "warning");
  assert.deepEqual(idleState(t0 + 15 * MIN, t0), { status: "expired", remainingMs: 0 });
  assert.equal(idleState(t0 + 3 * 60 * MIN, t0).status, "expired");   // ordinateur resté en veille des heures
});

test("l'avertissement rend le temps restant", () => {
  const t0 = 0;
  assert.equal(idleState(13 * MIN + 30_000, t0).remainingMs, 90_000);
  assert.equal(WARNING_LEAD_MS, 2 * MIN);
});

test("le maintien de session ne profite qu'à une personne active", () => {
  const start = 10 * MIN;
  assert.equal(shouldKeepAlive(start + 5 * MIN, start + 4 * MIN, start), true);        // active depuis le dernier renouvellement, 5 min écoulées
  assert.equal(shouldKeepAlive(start + 3 * MIN, start + 2 * MIN, start), false);       // trop tôt
  assert.equal(shouldKeepAlive(start + 9 * MIN, start - 1, start), false);             // aucune activité depuis : on laisse expirer
  assert.equal(shouldKeepAlive(start + KEEP_ALIVE_MS, start + 1, start), true);        // limite exacte
});

test("le compte à rebours s'affiche en minutes et secondes", () => {
  assert.equal(countdownLabel(120_000), "2:00");
  assert.equal(countdownLabel(65_000), "1:05");
  assert.equal(countdownLabel(59_100), "1:00");
  assert.equal(countdownLabel(0), "0:00");
  assert.equal(countdownLabel(-5), "0:00");
});
