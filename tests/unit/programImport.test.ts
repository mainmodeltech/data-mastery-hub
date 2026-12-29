import { test } from "node:test";
import assert from "node:assert/strict";

import { applyProgramImport, parseLiveDate, parseProgramRows, previewProgramImport } from "../../src/lib/import/programImport.ts";
import type { CourseModule } from "../../src/types/course.type.ts";
import { readFileSync } from "node:fs";
import { parseCsv } from "../../src/lib/import/csv.ts";

const H = ["Module", "Leçon", "Type", "Durée (min)", "Description", "Lien vidéo", "Date du live", "Lien du live", "Ressource (nom)", "Ressource (lien)"];
const row = (o: Partial<Record<number, string>>) => H.map((_, i) => o[i] ?? "");

test("programme : lignes valides", () => {
  const p = parseProgramRows([H, row({ 0: "M1", 1: "L1", 2: "Vidéo", 3: "8", 5: "https://v.com/1", 8: "Support", 9: "https://x.com/a.pdf" }), row({ 0: "M1", 1: "Live 1", 2: "live", 6: "25/12/2026 18:30" })]);
  assert.deepEqual(p.errors, []);
  assert.equal(p.lessons.length, 2);
  assert.equal(p.lessons[0].lesson.durationSeconds, 480);
  assert.equal(p.lessons[0].lesson.resources[0].fileType, "PDF");
  assert.equal(p.lessons[1].lesson.liveAt, "2026-12-25T18:30");
});

test("programme : erreurs ligne par ligne", () => {
  const p = parseProgramRows([H, row({ 0: "M1", 1: "L1", 2: "Vidéos" }), row({ 1: "L2", 2: "Quiz" }), row({ 0: "M", 1: "L3", 2: "Live", 6: "31/02/2026", 5: "ftp://x" })]);
  assert.equal(p.lessons.length, 0);
  assert.deepEqual(p.errors.map((e) => e.line), [2, 3, 4, 4]);
  assert.match(p.errors[0].message, /type inconnu "Vidéos"/);
});

test("programme : colonne obligatoire manquante, fichier vide", () => {
  assert.equal(parseProgramRows([["Module", "Type"], ["a", "Quiz"]]).errors[0].line, 1);
  assert.equal(parseProgramRows([]).errors.length, 1);
});

test("programme : date du live", () => {
  assert.equal(parseLiveDate("1/2/2027 9:05"), "2027-02-01T09:05");
  assert.equal(parseLiveDate("2027-02-01"), null);
});

test("programme : ajout seul, module de même titre, brouillons avec clientKey", () => {
  const content: CourseModule[] = [{ id: "m1", order: 1, title: "Module 1", lessons: [{ id: "l1", order: 1, title: "Existante", type: "VIDEO", status: "PUBLISHED", resources: [] }] }];
  const p = parseProgramRows([H, row({ 0: "  module 1 ", 1: "A", 2: "Vidéo" }), row({ 0: "Nouveau", 1: "B", 2: "Quiz" })]);
  const out = applyProgramImport(content, p);
  assert.equal(content[0].lessons.length, 1);
  assert.equal(out.length, 2);
  assert.deepEqual(out[0].lessons.map((l) => l.title), ["Existante", "A"]);
  assert.equal(out[0].lessons[1].order, 2);
  assert.equal(out[0].lessons[1].status, "DRAFT");
  assert.ok(out[0].lessons[1].clientKey);
  assert.equal(out[1].lessons[0].quiz?.passThreshold, 70);
  assert.equal(out[0].lessons[0].status, "PUBLISHED");
});

const HT = [...H, "Nature", "Délai", "Obligatoire"];
const travail = (o: Partial<Record<number, string>>) => HT.map((_, i) => o[i] ?? "");
const LABO = "https://labo.model-technologie.com";

test("programme : travail à rendre, réglages et valeurs par défaut", () => {
  const p = parseProgramRows([HT,
    travail({ 0: "M1", 1: "TP 1", 2: "Travail à rendre", 4: "Consignes", 10: "exercice", 11: "48 heures", 12: "Oui" }),
    travail({ 0: "M1", 1: "TP 2", 2: "travail a rendre" }),
    travail({ 0: "M1", 1: "TP 3", 2: "Travail à rendre", 11: "7" }),
  ]);
  assert.deepEqual(p.errors, []);
  assert.deepEqual(p.lessons[0].lesson.assignment, { kind: "EXERCICE", dueAmount: 48, dueUnit: "HOURS", required: true });
  assert.deepEqual(p.lessons[1].lesson.assignment, { kind: "TP", dueAmount: null, dueUnit: null, required: false });
  assert.deepEqual(p.lessons[2].lesson.assignment, { kind: "TP", dueAmount: 7, dueUnit: "DAYS", required: false });
  assert.equal(p.lessons[0].lesson.description, "Consignes");
  assert.equal(previewProgramImport([], p)[0].lessons[0].detail, "Travail à rendre · Exercice · 48 heures · obligatoire");
});

test("programme : travail à rendre, erreurs", () => {
  const p = parseProgramRows([HT,
    travail({ 0: "M1", 1: "A", 2: "Travail à rendre", 10: "Projet" }),
    travail({ 0: "M1", 1: "B", 2: "Travail à rendre", 11: "une semaine" }),
    travail({ 0: "M1", 1: "C", 2: "Travail à rendre", 11: "200 jours" }),
    travail({ 0: "M1", 1: "D", 2: "Travail à rendre", 12: "peut-être" }),
    travail({ 0: "M1", 1: "E", 2: "Vidéo", 11: "7 jours" }),
  ]);
  assert.deepEqual(p.errors.map((e) => e.line), [2, 3, 4, 5, 6]);
  assert.equal(p.lessons.length, 0);
});

test("programme : quatre travaux au plus par module, ceux déjà présents compris", () => {
  const existant = (id: string) => ({ id, order: 1, title: id, type: "ASSIGNMENT" as const, status: "DRAFT" as const, resources: [] });
  const modules: CourseModule[] = [{ id: "m1", order: 1, title: "Module 1", lessons: [existant("a"), existant("b"), existant("c")] }];
  const lignes = [HT, travail({ 0: "module 1", 1: "D", 2: "Travail à rendre" }), travail({ 0: "Module 1", 1: "E", 2: "Travail à rendre" })];
  const p = parseProgramRows(lignes, { modules });
  assert.deepEqual(p.errors.map((e) => e.line), [3]);
  assert.equal(p.lessons.length, 1);
});

test("programme : un lien /sql du laboratoire est annoncé comme atelier SQL", () => {
  const p = parseProgramRows([H,
    row({ 0: "M1", 1: "Atelier", 2: "Notebook", 8: "Atelier SQL M1", 9: `${LABO}/sql/?module=M1` }),
  ], { labUrl: LABO });
  assert.deepEqual(p.errors, []);
  assert.deepEqual(previewProgramImport([], p, LABO)[0].lessons.map((l) => l.detail), ["Ressource · Atelier SQL"]);
});

test("programme : notebook = ressource du laboratoire", () => {
  const p = parseProgramRows([H,
    row({ 0: "M1", 1: "N", 2: "Notebook", 8: "Notebook M1", 9: `${LABO}/ouvrir/M1` }),
    row({ 0: "M1", 1: "R", 2: "Ressource", 8: "Support", 9: "https://x.com/a.pdf" }),
  ], { labUrl: LABO });
  assert.deepEqual(p.errors, []);
  assert.equal(p.lessons[0].lesson.type, "RESOURCE");
  assert.deepEqual(previewProgramImport([], p, LABO)[0].lessons.map((l) => l.detail), ["Ressource · Notebook", "Ressource"]);

  const faux = parseProgramRows([H,
    row({ 0: "M1", 1: "N", 2: "Notebook" }),
    row({ 0: "M1", 1: "P", 2: "Notebook", 8: "Faux", 9: "https://labo.model-technologie.com.pirate.net/ouvrir/M1" }),
  ], { labUrl: LABO });
  assert.deepEqual(faux.errors.map((e) => e.line), [2, 3]);
});

test("programme : le modèle CSV publié s'importe sans erreur", () => {
  const texte = readFileSync(new URL("../../public/modeles/modele-programme.csv", import.meta.url), "utf-8");
  const p = parseProgramRows(parseCsv(texte), { labUrl: LABO });
  assert.deepEqual(p.errors, []);
  assert.deepEqual(p.lessons.map((l) => l.lesson.type), ["VIDEO", "LIVE", "QUIZ", "RESOURCE", "ASSIGNMENT"]);
});
