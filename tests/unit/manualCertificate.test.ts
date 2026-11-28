import { test } from "node:test";
import assert from "node:assert/strict";

import {
  emptyManualCertificate, isPrintable, longDate, parseSkills, printedSentence, toPayload, validateManualCertificate,
  type ManualCertificateForm,
} from "../../src/lib/manualCertificate.ts";

const TODAY = "2026-11-28";

const form = (over: Partial<ManualCertificateForm> = {}): ManualCertificateForm => ({
  ...emptyManualCertificate(TODAY), recipientName: "Fatou Sow", formationTitle: "Power BI — Data Analyst", ...over,
});

test("une saisie minimale (nom et formation) est valide", () => {
  assert.deepEqual(validateManualCertificate(form(), TODAY), {});
});

test("le nom et la formation sont obligatoires, espaces superflus ignorés", () => {
  const errors = validateManualCertificate(form({ recipientName: "   ", formationTitle: "" }), TODAY);
  assert.match(errors.recipientName ?? "", /obligatoire/);
  assert.match(errors.formationTitle ?? "", /obligatoire/);
});

test("la période est complète ou absente, et ne remonte pas le temps", () => {
  assert.match(validateManualCertificate(form({ periodStart: "2026-10-05" }), TODAY).periodEnd ?? "", /début et la fin/);
  assert.match(validateManualCertificate(form({ periodEnd: "2026-10-05" }), TODAY).periodStart ?? "", /début et la fin/);
  assert.match(validateManualCertificate(form({ periodStart: "2026-11-13", periodEnd: "2026-10-05" }), TODAY).periodEnd ?? "", /précéder/);
  assert.deepEqual(validateManualCertificate(form({ periodStart: "2026-10-05", periodEnd: "2026-10-05" }), TODAY), {});   // un seul jour : permis
});

test("la date de délivrance ne peut pas être dans le futur", () => {
  assert.match(validateManualCertificate(form({ issuedOn: "2026-11-29" }), TODAY).issuedOn ?? "", /futur/);
  assert.deepEqual(validateManualCertificate(form({ issuedOn: TODAY }), TODAY), {});
  assert.deepEqual(validateManualCertificate(form({ issuedOn: "" }), TODAY), {});   // vide : le serveur prend aujourd'hui
});

test("les compétences : une par ligne, doublons écartés, six au plus", () => {
  assert.deepEqual(parseSkills(" DAX \n\nmodélisation;  dax \nRLS"), ["DAX", "modélisation", "RLS"]);
  assert.equal(validateManualCertificate(form({ skills: "a\nb\nc\nd\ne\nf" }), TODAY).skills, undefined);
  assert.match(validateManualCertificate(form({ skills: "a\nb\nc\nd\ne\nf\ng" }), TODAY).skills ?? "", /6 compétences/);
});

test("seuls les caractères que la police du certificat sait dessiner sont acceptés", () => {
  assert.equal(isPrintable("Aïssatou Ndiaye-Diop — Power BI « avancé » d’été"), true);
  assert.equal(isPrintable("Ŋdiaye"), false);
  assert.equal(isPrintable("日本語"), false);
  assert.match(validateManualCertificate(form({ recipientName: "Ŋdiaye Sow" }), TODAY).recipientName ?? "", /ne sait pas imprimer/);
});

test("les longueurs maximales sont signalées avant l'envoi", () => {
  assert.match(validateManualCertificate(form({ durationLabel: "x".repeat(101) }), TODAY).durationLabel ?? "", /trop long/);
  assert.match(validateManualCertificate(form({ recipientName: "x".repeat(256) }), TODAY).recipientName ?? "", /trop long/);
});

test("la charge utile est nettoyée et omet les champs vides", () => {
  const payload = toPayload(form({ recipientName: "  Fatou   Sow ", durationLabel: "  ", skills: "DAX\n", trainerName: "" }));
  assert.deepEqual(payload, {
    recipientName: "Fatou Sow", formationTitle: "Power BI — Data Analyst", durationLabel: undefined, periodStart: undefined,
    periodEnd: undefined, skills: ["DAX"], includesProject: false, trainerName: undefined, issuedOn: TODAY,
  });
});

test("une date s'écrit en toutes lettres sans décalage de fuseau", () => {
  assert.equal(longDate("2027-01-05"), "5 janvier 2027");
  assert.equal(longDate("2026-12-31"), "31 décembre 2026");
  assert.equal(longDate("n'importe quoi"), "n'importe quoi");
});

test("la phrase imprimée reprend la construction du PDF", () => {
  assert.equal(printedSentence(form()), "pour avoir suivi et validé la formation Power BI — Data Analyst.");
  assert.equal(
    printedSentence(form({ durationLabel: "6 semaines, 48 h", periodStart: "2027-01-05", periodEnd: "2027-02-12", includesProject: true })),
    "pour avoir suivi et validé la formation Power BI — Data Analyst (6 semaines, 48 h), du 5 janvier 2027 au 12 février 2027, incluant un projet final évalué.",
  );
});
