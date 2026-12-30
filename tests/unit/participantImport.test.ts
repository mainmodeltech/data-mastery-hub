import { test } from "node:test";
import assert from "node:assert/strict";

import { parseCsv } from "../../src/lib/import/csv.ts";
import { MAX_PARTICIPANTS, parseParticipantRows } from "../../src/lib/import/participantImport.ts";

test("participants : colonnes reconnues dans n'importe quel ordre, lignes vides ignorées", () => {
  const p = parseParticipantRows(parseCsv("Adresse e-mail;NOM;Prénom;Service\nawa@exemple.test;Diop;Awa;Finance\n\nibou@exemple.test;Fall;Ibou;RH\n", { keepBlank: true }));
  assert.equal(p.error, null);
  assert.deepEqual(p.participants, [
    { firstName: "Awa", lastName: "Diop", email: "awa@exemple.test" },
    { firstName: "Ibou", lastName: "Fall", email: "ibou@exemple.test" },
  ]);
  assert.deepEqual(p.lines, [2, 4]);
});

test("participants : une colonne manquante est signalée", () => {
  const p = parseParticipantRows([["Nom complet", "E-mail"], ["Awa Diop", "awa@exemple.test"]]);
  assert.match(p.error ?? "", /Prénom/);
  assert.deepEqual(p.participants, []);
});

test("participants : fichier vide ou trop grand refusé", () => {
  const header = ["Prénom", "Nom", "E-mail"];
  assert.match(parseParticipantRows([header]).error ?? "", /aucun participant/);
  const many = Array.from({ length: MAX_PARTICIPANTS + 1 }, (_, i) => ["P", `N${i}`, `p${i}@exemple.test`]);
  assert.match(parseParticipantRows([header, ...many]).error ?? "", /au plus/);
});
