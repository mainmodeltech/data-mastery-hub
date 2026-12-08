import { test } from "node:test";
import assert from "node:assert/strict";

import { canEditAddress, mailAction, recipientOf, type CertificateMailState } from "../../src/lib/certificateMail.ts";

const manual = (over: Partial<CertificateMailState> = {}): CertificateMailState => ({
  manual: true, status: "VALID", learnerEmail: null, recipientEmail: null, lastEmailedAt: null, ...over,
});
const account = (over: Partial<CertificateMailState> = {}): CertificateMailState => ({
  manual: false, status: "VALID", learnerEmail: "aminata@example.com", recipientEmail: null, lastEmailedAt: null, ...over,
});

test("un certificat saisi sans adresse propose d'en ajouter une", () => {
  assert.deepEqual(mailAction(manual()), { kind: "add-address" });
});

test("avec une adresse, un certificat saisi à la main s'envoie d'abord, sans confirmation", () => {
  assert.deepEqual(mailAction(manual({ recipientEmail: "francelin@example.com" })),
    { kind: "send", label: "Envoyer", to: "francelin@example.com", confirm: false });
});

test("une fois envoyé, le bouton devient « Renvoyer » et demande confirmation", () => {
  assert.deepEqual(mailAction(manual({ recipientEmail: "francelin@example.com", lastEmailedAt: "2026-12-08T10:00:00" })),
    { kind: "send", label: "Renvoyer", to: "francelin@example.com", confirm: true });
});

test("un certificat de compte s'écrit à l'adresse du compte et se « renvoie » toujours", () => {
  assert.deepEqual(mailAction(account()), { kind: "send", label: "Renvoyer", to: "aminata@example.com", confirm: false });
  assert.equal(recipientOf(account()), "aminata@example.com");
  assert.equal(recipientOf(manual({ recipientEmail: "a@b.fr" })), "a@b.fr");
  assert.equal(recipientOf(manual()), null);
});

test("rien à proposer pour un certificat révoqué ou en attente de validation", () => {
  assert.deepEqual(mailAction(manual({ status: "REVOKED", recipientEmail: "a@b.fr" })), { kind: "none" });
  assert.deepEqual(mailAction(account({ status: "PENDING" })), { kind: "none" });
});

test("l'adresse ne se corrige que sur un certificat saisi à la main et encore valide", () => {
  assert.equal(canEditAddress(manual()), true);
  assert.equal(canEditAddress(manual({ status: "REVOKED" })), false);
  assert.equal(canEditAddress(account()), false);
});
