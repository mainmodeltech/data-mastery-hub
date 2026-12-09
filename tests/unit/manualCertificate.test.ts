import { test } from "node:test";
import assert from "node:assert/strict";

import {
  emptyManualCertificate, formFromCertificate, hasChanges, isPrintable, longDate, parseSkills, printedIntro, printedSentence, toPayload, toUpdatePayload, validateManualCertificate,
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
    kind: "REUSSITE", recipientName: "Fatou Sow", formationTitle: "Power BI — Data Analyst", durationLabel: undefined, periodStart: undefined,
    periodEnd: undefined, skills: ["DAX"], includesProject: false, honors: false, description: undefined, trainerName: undefined, issuedOn: TODAY,
    email: undefined, sendEmail: undefined,
  });
});

test("l'adresse e-mail est facultative ; si elle est saisie, elle doit être valide", () => {
  assert.deepEqual(validateManualCertificate(form({ email: "" }), TODAY), {});
  assert.deepEqual(validateManualCertificate(form({ email: "  Francelin@Example.COM " }), TODAY), {});
  for (const bad of ["francelin", "francelin@", "@example.com", "a b@example.com", "a@example", "a@@example.com", "a@example..com"]) {
    assert.match(validateManualCertificate(form({ email: bad }), TODAY).email ?? "", /pas valide/, bad);
  }
  assert.match(validateManualCertificate(form({ email: `${"x".repeat(250)}@example.com` }), TODAY).email ?? "", /trop longue/);
});

test("avec une adresse, la charge utile la normalise et demande l'envoi (case cochée par défaut)", () => {
  const payload = toPayload(form({ email: "  Francelin@Example.COM " }));
  assert.equal(payload.email, "francelin@example.com");
  assert.equal(payload.sendEmail, true);
  assert.equal(toPayload(form({ email: "a@b.fr", sendNow: false })).sendEmail, false);
});

test("sans adresse, aucune demande d'envoi n'est transmise, même si la case est cochée", () => {
  const payload = toPayload(form({ email: "   ", sendNow: true }));
  assert.equal(payload.email, undefined);
  assert.equal(payload.sendEmail, undefined);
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

test("la nature du certificat change la phrase automatique", () => {
  assert.equal(printedSentence(form({ kind: "PARTICIPATION", durationLabel: "2 mois" })), "pour avoir participé à la formation Power BI — Data Analyst (2 mois).");
  assert.equal(printedSentence(form({ kind: "COACHING" })), "pour avoir suivi le programme de coaching Power BI — Data Analyst.");
  // Le projet final ne se mentionne que sur un certificat de réussite
  assert.equal(printedSentence(form({ kind: "PARTICIPATION", includesProject: true })), "pour avoir participé à la formation Power BI — Data Analyst.");
});

test("un texte libre remplace la phrase automatique, la mention d'honneur change l'introduction", () => {
  assert.equal(printedSentence(form({ description: "  pour son   assiduité. " })), "pour son assiduité.");
  assert.equal(printedIntro({ honors: false }), "Ce certificat est décerné à");
  assert.equal(printedIntro({ honors: true }), "Ce certificat est décerné avec honneurs et félicitations à");
});

test("le texte libre est limité à 400 caractères et à des caractères imprimables", () => {
  assert.match(validateManualCertificate(form({ description: "x".repeat(401) }), TODAY).description ?? "", /trop long/);
  assert.match(validateManualCertificate(form({ description: "pour Ŋdiaye" }), TODAY).description ?? "", /imprimer/);
  assert.deepEqual(validateManualCertificate(form({ description: "pour son travail." }), TODAY), {});
});

test("la charge utile porte la nature, la mention et le texte libre ; le projet final seulement pour une réussite", () => {
  const payload = toPayload(form({ kind: "PARTICIPATION", includesProject: true, honors: true, description: " pour  son travail " }));
  assert.equal(payload.kind, "PARTICIPATION");
  assert.equal(payload.includesProject, false);
  assert.equal(payload.honors, true);
  assert.equal(payload.description, "pour son travail");
  assert.equal(toPayload(form()).description, undefined);
  assert.equal(toPayload(form()).kind, "REUSSITE");
});

// ── Correction d'un certificat déjà délivré ──

const issued = {
  kind: "PARTICIPATION" as const, learnerName: "Fatou Sw", formationTitle: "Power BI — Data Analyst", durationLabel: "6 semaines",
  periodStart: "2026-10-05", periodEnd: "2026-11-13", skills: ["DAX", "Modélisation"], includesProject: false, honors: true,
  description: null, trainerName: "Moussa Fall", issuedAt: "2026-11-20T12:00:00",
};

test("le formulaire de correction reprend ce qui est imprimé, la date sans l'heure", () => {
  const f = formFromCertificate(issued);
  assert.equal(f.recipientName, "Fatou Sw");
  assert.equal(f.skills, "DAX\nModélisation");
  assert.equal(f.issuedOn, "2026-11-20");
  assert.equal(f.description, "");
  assert.equal(f.honors, true);
  assert.deepEqual(validateManualCertificate(f, TODAY), {}, "un certificat existant doit pouvoir être renvoyé tel quel");
});

test("la charge utile de correction n'emporte jamais d'adresse e-mail, et le renvoi seulement s'il est demandé", () => {
  const f = { ...formFromCertificate(issued), email: "x@exemple.com", sendNow: true };
  const payload = toUpdatePayload(f);
  assert.equal("email" in payload, false);
  assert.equal("sendEmail" in payload, false);
  assert.equal("resend" in payload, false);
  assert.equal(toUpdatePayload(f, true).resend, true);
  assert.equal(payload.recipientName, "Fatou Sw");
  assert.deepEqual(payload.skills, ["DAX", "Modélisation"]);
});

test("effacer un champ facultatif l'envoie vide pour que le serveur l'efface", () => {
  const payload = toUpdatePayload({ ...formFromCertificate(issued), trainerName: "", durationLabel: "  ", periodStart: "", periodEnd: "" });
  assert.equal(payload.trainerName, undefined);
  assert.equal(payload.durationLabel, undefined);
  assert.equal(payload.periodStart, undefined);
  assert.equal(payload.periodEnd, undefined);
});

test("la correction n'est possible que si quelque chose a changé (espaces superflus ignorés)", () => {
  const initial = formFromCertificate(issued);
  assert.equal(hasChanges(initial, { ...initial }), false);
  assert.equal(hasChanges(initial, { ...initial, recipientName: "  Fatou   Sw " }), false);
  assert.equal(hasChanges(initial, { ...initial, recipientName: "Fatou Sow" }), true);
  assert.equal(hasChanges(initial, { ...initial, honors: false }), true);
  assert.equal(hasChanges(initial, { ...initial, skills: "DAX" }), true);
});

test("passer à un autre type que la réussite retire le projet final de la correction", () => {
  const f = { ...formFromCertificate({ ...issued, kind: "REUSSITE", includesProject: true }) };
  assert.equal(toUpdatePayload(f).includesProject, true);
  assert.equal(toUpdatePayload({ ...f, kind: "COACHING" }).includesProject, false);
});
