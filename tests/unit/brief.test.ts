import { test } from "node:test";
import assert from "node:assert/strict";

import { briefInline, parseBrief } from "../../src/lib/brief.ts";

const CONSIGNE = `En binôme, répondez avec SQL à une question. Choisissez un sujet :
A. Réseau d'agents : quelles régions soutenir ?
B. Portefeuille marchands : lesquels décrochent ?

Livrables :
1. Votre fichier de requêtes (.sql).
2. Une note d'une page.

Barème sur 100 : question bien définie 15, SQL juste 25, soutenance 10.
Le projet est validé à partir de 60 sur 100.`;

test("consigne : les choix, les livrables et le barème sont séparés", () => {
  const b = parseBrief(CONSIGNE);
  assert.deepEqual(b.map((x) => x.t), ["p", "options", "heading", "ol", "scale", "p"]);
  assert.deepEqual(b[1], {
    t: "options",
    items: [
      { key: "A", title: "Réseau d'agents", text: "Quelles régions soutenir ?" },
      { key: "B", title: "Portefeuille marchands", text: "Lesquels décrochent ?" },
    ],
  });
  assert.equal(b[4].t === "scale" && b[4].items.length, 3);
  assert.equal(b[4].t === "scale" && b[4].items[1].points, 25);
});

test("consigne : un « A. » seul reste du texte, un barème sans points reste une phrase", () => {
  assert.equal(parseBrief("A. Diop animera la séance.")[0].t, "p");
  assert.equal(parseBrief("Barème : communiqué en séance.")[0].t, "p");
});

test("consigne : les « * » du SQL ne sont pas interprétés, le code et le gras le sont", () => {
  assert.deepEqual(briefInline("SELECT * FROM t WHERE a * 2 > 1"), [{ kind: "text", value: "SELECT * FROM t WHERE a * 2 > 1" }]);
  assert.deepEqual(briefInline("Utilisez `COUNT(*)` et **commentez**.").map((p) => p.kind), ["text", "code", "text", "bold", "text"]);
});
