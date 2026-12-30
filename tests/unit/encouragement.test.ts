import { test } from "node:test";
import assert from "node:assert/strict";

import { quizVerdict } from "../../src/lib/encouragement.ts";

test("quiz réussi : félicitations, et « sans faute » à 100 %", () => {
  assert.match(quizVerdict({ passed: true, score: 80, passThreshold: 70, attemptsLeft: null }).title, /Félicitations/);
  assert.match(quizVerdict({ passed: true, score: 100, passThreshold: 70, attemptsLeft: null }).title, /Sans faute/);
});

test("quiz raté : encouragement et points manquants", () => {
  const near = quizVerdict({ passed: false, score: 63, passThreshold: 70, attemptsLeft: 2 });
  assert.match(near.title, /presque/);
  assert.match(near.text, /7 points/);
  assert.match(near.text, /réessayez/);
  const far = quizVerdict({ passed: false, score: 20, passThreshold: 70, attemptsLeft: 0 });
  assert.match(far.title, /Pas encore/);
  assert.match(far.text, /plus de tentative/);
});
