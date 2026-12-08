import { test } from "node:test";
import assert from "node:assert/strict";

import {
  certificateIntro, certificateSentence, certificateSentenceParts, certificateSubtitle, kindOf, linkedInShareUrl,
} from "../../src/lib/certificateText.ts";

const base = { formationTitle: "Power BI — Data Analyst" };

test("la nature du certificat donne le sous-titre ; une valeur inconnue ou absente est une réussite", () => {
  assert.equal(certificateSubtitle("PARTICIPATION"), "De participation");
  assert.equal(certificateSubtitle("COACHING"), "De coaching");
  assert.equal(certificateSubtitle(undefined), "De réussite");
  assert.equal(kindOf("n'importe quoi"), "REUSSITE");
});

test("la phrase suit la nature, la durée et la période, comme le PDF", () => {
  assert.equal(certificateSentence({ ...base, kind: "REUSSITE" }), "pour avoir suivi et validé la formation Power BI — Data Analyst.");
  assert.equal(
    certificateSentence({ ...base, kind: "PARTICIPATION", durationLabel: "2 mois", periodStart: "2026-10-05", periodEnd: "2026-11-13" }),
    "pour avoir participé à la formation Power BI — Data Analyst (2 mois), du 5 octobre 2026 au 13 novembre 2026.",
  );
  assert.equal(certificateSentence({ ...base, kind: "COACHING" }), "pour avoir suivi le programme de coaching Power BI — Data Analyst.");
});

test("le projet final ne se mentionne que pour une réussite", () => {
  assert.match(certificateSentence({ ...base, kind: "REUSSITE", includesProject: true }), /incluant un projet final évalué\.$/);
  assert.doesNotMatch(certificateSentence({ ...base, kind: "PARTICIPATION", includesProject: true }), /projet final/);
});

test("un texte libre remplace la phrase ; l'intitulé de la formation est isolé pour être mis en gras", () => {
  assert.deepEqual(certificateSentenceParts({ ...base, description: "  pour   son assiduité. " }), [{ text: "pour son assiduité.", strong: false }]);
  const parts = certificateSentenceParts({ ...base });
  assert.deepEqual(parts.filter((p) => p.strong).map((p) => p.text), ["Power BI — Data Analyst"]);
});

test("l'introduction porte la mention d'honneur", () => {
  assert.equal(certificateIntro(false), "Ce certificat est décerné à");
  assert.equal(certificateIntro(true), "Ce certificat est décerné avec honneurs et félicitations à");
});

test("l'adresse de partage LinkedIn encode la page", () => {
  assert.equal(
    linkedInShareUrl("https://www.model-technologie.com/certificats/MT-2026-X-1-AB"),
    "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fwww.model-technologie.com%2Fcertificats%2FMT-2026-X-1-AB",
  );
});
