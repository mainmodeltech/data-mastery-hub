import { test } from "node:test";
import assert from "node:assert/strict";

import { addDays, defaultNewDueDate, minNewDueDate, validateExtension } from "../../src/lib/extendDeadline.ts";

const TODAY = "2026-12-02";

test("addDays traverse les fins de mois et d'année", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
});

test("la date minimale est le lendemain de l'échéance actuelle, jamais avant aujourd'hui", () => {
  assert.equal(minNewDueDate("2026-12-10", TODAY), "2026-12-11");   // échéance future
  assert.equal(minNewDueDate("2026-11-15", TODAY), TODAY);          // échéance passée de longue date : aujourd'hui
  assert.equal(minNewDueDate("2026-12-01", TODAY), TODAY);          // en retard d'un jour
  assert.equal(minNewDueDate(null, TODAY), TODAY);
});

test("la proposition par défaut est à une semaine, ou au minimum s'il est plus tard", () => {
  assert.equal(defaultNewDueDate("2026-11-15", TODAY), "2026-12-09");
  assert.equal(defaultNewDueDate("2026-12-20", TODAY), "2026-12-21");
});

test("validation : date postérieure, pas dans le passé, motif obligatoire", () => {
  assert.deepEqual(validateExtension({ dueDate: "2026-12-09", reason: "Paiement annoncé" }, "2026-11-15", TODAY), {});
  assert.match(validateExtension({ dueDate: "", reason: "x" }, null, TODAY).dueDate ?? "", /obligatoire/);
  assert.match(validateExtension({ dueDate: "2026-12-01", reason: "x" }, "2026-11-15", TODAY).dueDate ?? "", /passé/);
  assert.match(validateExtension({ dueDate: "2026-12-10", reason: "x" }, "2026-12-10", TODAY).dueDate ?? "", /postérieure/);
  assert.match(validateExtension({ dueDate: "2026-12-09", reason: "   " }, null, TODAY).reason ?? "", /obligatoire/);
  assert.match(validateExtension({ dueDate: "2026-12-09", reason: "x".repeat(1001) }, null, TODAY).reason ?? "", /trop long/);
});
