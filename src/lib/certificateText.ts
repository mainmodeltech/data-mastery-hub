/**
 * certificateText — les textes d'un certificat tels qu'ils s'affichent sur la page publique de vérification.
 * Même construction que le PDF (CertificatePdfGenerator) : le titre, la phrase et la mention d'honneur changent avec la nature du
 * certificat, et un texte libre remplace la phrase automatique. Logique pure, sans dépendance : testée avec `node --test`.
 */
import { KIND_LABELS, longDate, type CertificateKind } from "./manualCertificate.ts";

export interface CertificateTextInput {
  kind?: CertificateKind | null;
  formationTitle: string;
  durationLabel?: string | null;
  periodStart?: string | null;
  periodEnd?: string | null;
  includesProject?: boolean;
  description?: string | null;
  honors?: boolean;
}

/** Une valeur absente ou inconnue (certificats antérieurs, ancienne API) est un certificat de réussite. */
export const kindOf = (value: string | null | undefined): CertificateKind =>
  value === "PARTICIPATION" || value === "COACHING" ? value : "REUSSITE";

/** « De réussite », « De participation », « De coaching ». */
export const certificateSubtitle = (kind: string | null | undefined): string => KIND_LABELS[kindOf(kind)];

export const certificateIntro = (honors?: boolean): string =>
  honors ? "Ce certificat est décerné avec honneurs et félicitations à" : "Ce certificat est décerné à";

const SENTENCE_START: Record<CertificateKind, string> = {
  REUSSITE: "pour avoir suivi et validé la formation",
  PARTICIPATION: "pour avoir participé à la formation",
  COACHING: "pour avoir suivi le programme de coaching",
};

/** Sépare la phrase en morceaux pour mettre l'intitulé de la formation en gras ; un texte libre n'a qu'un morceau. */
export function certificateSentenceParts(c: CertificateTextInput): { text: string; strong: boolean }[] {
  const free = c.description?.replace(/\s+/g, " ").trim();
  if (free) return [{ text: free, strong: false }];
  const kind = kindOf(c.kind);
  let tail = "";
  if (c.durationLabel?.trim()) tail += ` (${c.durationLabel.trim()})`;
  if (c.periodStart && c.periodEnd) tail += `, du ${longDate(c.periodStart)} au ${longDate(c.periodEnd)}`;
  tail += kind === "REUSSITE" && c.includesProject ? ", incluant un projet final évalué." : ".";
  return [
    { text: `${SENTENCE_START[kind]} `, strong: false },
    { text: c.formationTitle, strong: true },
    { text: tail, strong: false },
  ];
}

export const certificateSentence = (c: CertificateTextInput): string => certificateSentenceParts(c).map((p) => p.text).join("");

/** Adresse de partage LinkedIn d'une page (LinkedIn lit l'aperçu — image et titre — depuis la page elle-même). */
export const linkedInShareUrl = (pageUrl: string): string =>
  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`;
