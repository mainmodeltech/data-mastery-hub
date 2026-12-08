/**
 * certificateMail — ce que l'écran des certificats propose pour l'envoi par e-mail, selon l'état du certificat.
 * Logique pure, sans dépendance : testée avec `node --test`.
 *
 * Un certificat de compte s'écrit à l'adresse du compte ; un certificat saisi à la main, à l'adresse notée à la saisie
 * (ou ajoutée ensuite). Sans adresse, on ne peut que partager le lien de vérification.
 */

export interface CertificateMailState {
  manual: boolean;
  status: string;
  learnerEmail: string | null;
  recipientEmail?: string | null;
  lastEmailedAt?: string | null;
}

export type MailAction =
  /** Pas d'adresse : proposer d'en ajouter une. */
  | { kind: "add-address" }
  /** Envoyer ou renvoyer ; `confirm` quand un envoi a déjà eu lieu (éviter le doublon par mégarde). */
  | { kind: "send"; label: "Envoyer" | "Renvoyer"; to: string; confirm: boolean }
  /** Rien à proposer (révoqué ou en attente de validation). */
  | { kind: "none" };

/** L'adresse à laquelle le certificat est envoyé, s'il y en a une. */
export const recipientOf = (c: CertificateMailState): string | null => c.learnerEmail || c.recipientEmail || null;

export function mailAction(c: CertificateMailState): MailAction {
  if (c.status !== "VALID") return { kind: "none" };
  const to = recipientOf(c);
  if (!to) return c.manual ? { kind: "add-address" } : { kind: "none" };
  const alreadySent = Boolean(c.lastEmailedAt);
  // Un certificat de compte est envoyé à sa validation, même quand on n'a pas gardé la date : « Renvoyer » reste le bon mot
  const label = alreadySent || !c.manual ? "Renvoyer" : "Envoyer";
  return { kind: "send", label, to, confirm: alreadySent };
}

/** Une adresse peut être ajoutée ou corrigée sur un certificat saisi à la main, tant qu'il n'est pas révoqué. */
export const canEditAddress = (c: CertificateMailState): boolean => c.manual && c.status === "VALID";
