import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAX_ASSIGNMENTS_PER_MODULE, assignmentProblem, assignmentSummary, countAssignments, defaultAssignment, dueLabel, blocksNextModule, countsForProgress,
} from "../../src/lib/assignment.ts";

const labels = { TP: "TP", EXERCICE: "Exercice", PRATIQUE: "Pratique" };

test("un nouveau travail est un TP facultatif sans échéance", () => {
  assert.deepEqual(defaultAssignment(), { kind: "TP", dueAmount: null, dueUnit: null, required: false });
});

test("délai en clair, avec le pluriel", () => {
  assert.equal(dueLabel({ dueAmount: 1, dueUnit: "DAYS" }), "1 jour");
  assert.equal(dueLabel({ dueAmount: 3, dueUnit: "DAYS" }), "3 jours");
  assert.equal(dueLabel({ dueAmount: 48, dueUnit: "HOURS" }), "48 heures");
  assert.equal(dueLabel({ dueAmount: null, dueUnit: null }), "Sans échéance");
  assert.equal(dueLabel(null), "Sans échéance");
});

test("résumé d'une ligne du programme", () => {
  assert.equal(assignmentSummary({ kind: "EXERCICE", dueAmount: 2, dueUnit: "DAYS", required: true }, labels), "Exercice · 2 jours · obligatoire");
  assert.equal(assignmentSummary(defaultAssignment(), labels), "TP · Sans échéance · facultatif");
  assert.equal(assignmentSummary(null, labels), "Travail à rendre");
});

test("le délai est tout ou rien, borné selon l'unité", () => {
  assert.equal(assignmentProblem(defaultAssignment()), null);
  assert.equal(assignmentProblem({ kind: "TP", dueAmount: 720, dueUnit: "HOURS", required: false }), null);
  assert.equal(assignmentProblem({ kind: "TP", dueAmount: 180, dueUnit: "DAYS", required: true }), null);
  assert.match(assignmentProblem({ kind: "TP", dueAmount: 721, dueUnit: "HOURS", required: false })!, /720/);
  assert.match(assignmentProblem({ kind: "TP", dueAmount: 181, dueUnit: "DAYS", required: false })!, /180/);
  assert.ok(assignmentProblem({ kind: "TP", dueAmount: 0, dueUnit: "DAYS", required: false }));
  assert.ok(assignmentProblem({ kind: "TP", dueAmount: 1.5, dueUnit: "DAYS", required: false }));
  assert.match(assignmentProblem({ kind: "TP", dueAmount: 3, dueUnit: null, required: false })!, /unité/);
  assert.match(assignmentProblem({ kind: "TP", dueAmount: null, dueUnit: "DAYS", required: false })!, /unité/);
});

test("le comptage ne retient que les travaux", () => {
  assert.equal(MAX_ASSIGNMENTS_PER_MODULE, 4);
  assert.equal(countAssignments([{ type: "VIDEO" }, { type: "ASSIGNMENT" }, { type: "ASSIGNMENT" }, { type: "QUIZ" }]), 2);
  assert.equal(countAssignments([]), 0);
});

test("blocksNextModule : un live ne ferme jamais le module suivant, mais compte dans la progression", () => {
  assert.equal(blocksNextModule({ type: "LIVE" }), false);
  assert.equal(countsForProgress({ type: "LIVE" }), true);
  assert.equal(blocksNextModule({ type: "VIDEO" }), true);
  assert.equal(blocksNextModule({ type: "QUIZ" }), true);
  assert.equal(blocksNextModule({ type: "ASSIGNMENT", assignment: null }), false);
});
