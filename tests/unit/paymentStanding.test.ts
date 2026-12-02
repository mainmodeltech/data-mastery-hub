import { test } from "node:test";
import assert from "node:assert/strict";

import { lateLabel, overdueBanner, overduePayments, paymentLabel, type PaymentLike } from "../../src/lib/paymentStanding.ts";

const pay = (over: Partial<PaymentLike> = {}): PaymentLike => ({
  id: "p", formationTitle: "Power BI", installmentNumber: 2, installmentCount: 3, dueDate: "2026-11-20", status: "PENDING", overdue: true, daysOverdue: 3, ...over,
});

test("seule une échéance en attente que le serveur déclare en retard compte", () => {
  const list = [
    pay({ id: "a" }),
    pay({ id: "b", overdue: false }),
    pay({ id: "c", status: "DECLARED" }),          // déclaré : jamais en retard, même si le drapeau était présent
    pay({ id: "d", status: "CONFIRMED" }),
    pay({ id: "e", overdue: undefined }),
  ];
  assert.deepEqual(overduePayments(list).map((p) => p.id), ["a"]);
  assert.deepEqual(overduePayments(undefined), []);
});

test("la plus en retard passe en premier", () => {
  const list = [pay({ id: "a", daysOverdue: 2 }), pay({ id: "b", daysOverdue: 9 }), pay({ id: "c", daysOverdue: 5 })];
  assert.deepEqual(overduePayments(list).map((p) => p.id), ["b", "c", "a"]);
});

test("les libellés de retard", () => {
  assert.equal(lateLabel(1), "1 jour de retard");
  assert.equal(lateLabel(3), "3 jours de retard");
  assert.equal(lateLabel(0), "échéance dépassée");
  assert.equal(lateLabel(undefined), "échéance dépassée");
});

test("le libellé d'une échéance n'affiche « 2/3 » que pour un paiement fractionné", () => {
  assert.equal(paymentLabel(pay()), "Power BI — échéance 2/3");
  assert.equal(paymentLabel(pay({ installmentCount: 1, installmentNumber: 1 })), "Power BI");
});

test("pas de bannière sans retard ; le titre s'accorde au nombre d'échéances", () => {
  assert.equal(overdueBanner([pay({ overdue: false })]), null);
  assert.equal(overdueBanner([]), null);
  assert.deepEqual(overdueBanner([pay()]), { title: "Un paiement est en retard", lines: ["Power BI — échéance 2/3 : 3 jours de retard"] });
  const two = overdueBanner([pay({ id: "a", daysOverdue: 1 }), pay({ id: "b", formationTitle: "Excel VBA", installmentCount: 1, installmentNumber: 1, daysOverdue: 4 })]);
  assert.equal(two?.title, "2 paiements sont en retard");
  assert.deepEqual(two?.lines, ["Excel VBA : 4 jours de retard", "Power BI — échéance 2/3 : 1 jour de retard"]);
});
