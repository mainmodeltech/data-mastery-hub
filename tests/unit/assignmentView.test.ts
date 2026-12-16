import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allowanceLabel, canEdit, canSubmit, deadlineLabel, draftOf, durationLabel, fileProblem, kindName, submittedDeposits,
} from "../../src/lib/assignmentView.ts";
import type { AssignmentDeposit } from "../../src/types/assignment.type.ts";

const dep = (number: number, submittedAt: string | null, files = 1): AssignmentDeposit => ({
  number, submittedAt, late: false, note: null, feedback: [],
  files: Array.from({ length: files }, (_, i) => ({ id: `f${number}${i}`, name: "a.pdf", sizeLabel: "1 Ko", uploadedAt: "2026-12-16T10:00:00", downloadUrl: "x" })),
});

test("noms et délai annoncé avant l'ouverture", () => {
  assert.equal(kindName("EXERCICE"), "Exercice");
  assert.equal(allowanceLabel({ dueAmount: 3, dueUnit: "DAYS" }), "3 jours");
  assert.equal(allowanceLabel({ dueAmount: 1, dueUnit: "HOURS" }), "1 heure");
  assert.equal(allowanceLabel({ dueAmount: null, dueUnit: null }), null);
});

test("durées en clair", () => {
  assert.equal(durationLabel(30_000), "moins d'une minute");
  assert.equal(durationLabel(12 * 60_000), "12 min");
  assert.equal(durationLabel(195 * 60_000), "3 h 15");
  assert.equal(durationLabel(180 * 60_000), "3 h");
  assert.equal(durationLabel((2 * 1440 + 4 * 60) * 60_000), "2 j 4 h");
  assert.equal(durationLabel(2 * 1440 * 60_000), "2 j");
});

test("temps restant ou dépassé", () => {
  const now = new Date("2026-12-16T10:00:00");
  assert.deepEqual(deadlineLabel("2026-12-16T13:15:00", now), { text: "Il vous reste 3 h 15", overdue: false });
  assert.deepEqual(deadlineLabel("2026-12-16T08:00:00", now), { text: "Délai dépassé depuis 2 h", overdue: true });
  assert.equal(deadlineLabel(null, now), null);
});

test("seuls « en cours » et « à reprendre » se modifient", () => {
  assert.equal(canEdit("OPENED"), true);
  assert.equal(canEdit("CHANGES_REQUESTED"), true);
  for (const s of ["NOT_STARTED", "SUBMITTED", "VALIDATED"] as const) assert.equal(canEdit(s), false);
});

test("brouillon, dépôts rendus, et droit de rendre", () => {
  const rendu = dep(1, "2026-12-16T11:00:00");
  const brouillon = dep(2, null);
  assert.equal(draftOf({ deposits: [rendu] }), undefined);
  assert.equal(draftOf({ deposits: [rendu, brouillon] }), brouillon);
  assert.deepEqual(submittedDeposits({ deposits: [rendu, brouillon] }), [rendu]);
  assert.equal(canSubmit({ status: "CHANGES_REQUESTED", deposits: [rendu, brouillon] }), true);
  assert.equal(canSubmit({ status: "CHANGES_REQUESTED", deposits: [rendu] }), false);
  assert.equal(canSubmit({ status: "OPENED", deposits: [dep(1, null, 0)] }), false);
  assert.equal(canSubmit({ status: "SUBMITTED", deposits: [dep(1, null)] }), false);
});

test("contrôle d'un fichier avant envoi", () => {
  const o = { acceptedExtensions: ["pdf", "xlsx"], maxFileMb: 25, maxFiles: 10 };
  assert.equal(fileProblem({ name: "Rapport.PDF", size: 1000 }, o, 0), null);
  assert.match(fileProblem({ name: "a.pdf", size: 1000 }, o, 10)!, /10 fichiers/);
  assert.match(fileProblem({ name: "a.pdf", size: 0 }, o, 0)!, /vide/);
  assert.match(fileProblem({ name: "a.pdf", size: 26 * 1024 * 1024 }, o, 0)!, /25 Mo/);
  assert.match(fileProblem({ name: "page.html", size: 10 }, o, 0)!, /pas accepté/);
  assert.match(fileProblem({ name: "sans-extension", size: 10 }, o, 0)!, /pas accepté/);
});
