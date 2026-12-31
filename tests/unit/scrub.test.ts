import test from "node:test";
import assert from "node:assert/strict";
import { scrubText, scrubTrail, scrubUrl } from "../../src/lib/scrub.ts";

test("les liens secrets sont masqués, avec leur requête et leur ancre", () => {
  assert.equal(scrubUrl("https://www.exemple.test/paiement/abc"), "https://www.exemple.test/paiement/:secret");
  assert.equal(scrubUrl("/coaching/paiement/Zk3n_q9?x=1"), "/coaching/paiement/:secret");
  assert.equal(scrubUrl("/certificats/MT-2027-0001"), "/certificats/:secret");
  assert.equal(scrubUrl("/connexion/lien?token=secret#ancre"), "/connexion/lien");
  assert.equal(scrubUrl("/api/v1/admin/sessions/3f2b8c1e-9d4a-4c77-8a11-2b6e5f0d9a31"), "/api/v1/admin/sessions/:secret");
});

test("les pages et les fichiers du site restent lisibles", () => {
  assert.equal(scrubUrl("/espace/formations"), "/espace/formations");
  assert.equal(scrubUrl("https://site.test/assets/AdminInscriptions-BkQ3k2Jd9.js"), "https://site.test/assets/AdminInscriptions-BkQ3k2Jd9.js");
  assert.equal(scrubUrl("https://labo-staging2027-model.test/sql/"), "https://labo-staging2027-model.test/sql/");
});

test("e-mails et numéros sont masqués, pas les dates", () => {
  assert.equal(scrubText("Échec pour awa.diop@exemple.test au +221 77 123 45 67"), "Échec pour [email] au [numéro]");
  assert.equal(scrubText("appel 771234567"), "appel [numéro]");
  assert.equal(scrubText("Séance du 2027-01-09 à 19:00"), "Séance du 2027-01-09 à 19:00");
  assert.equal(scrubText("Échec GET https://api.test/api/v1/x?email=a@b.sn"), "Échec GET https://api.test/api/v1/x");
});

test("le fil d'actions ne garde ni console ni libellés", () => {
  assert.equal(scrubTrail({ category: "console", message: "awa@exemple.test" }), null);
  assert.equal(
    scrubTrail({ category: "ui.click", message: 'button.btn[aria-label="Fiche de Awa Diop"]' })?.message,
    "button.btn",
  );
  assert.deepEqual(scrubTrail({ category: "fetch", data: { url: "/api/v1/x?q=Awa", method: "GET" } })?.data, {
    url: "/api/v1/x",
    method: "GET",
  });
});
