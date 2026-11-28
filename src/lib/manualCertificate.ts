/**
 * manualCertificate — certificat saisi à la main pour une personne absente de la base (cohorte terminée hors suivi, par exemple).
 * Logique pure : nettoyage de la saisie, validation (mêmes règles que le serveur, pour répondre avant l'envoi), charge utile
 * et phrase telle qu'elle sera imprimée sur le certificat. Aucune dépendance : testée avec `node --test`.
 */

export interface ManualCertificateForm {
  recipientName: string;
  formationTitle: string;
  durationLabel: string;
  /** Dates au format AAAA-MM-JJ (champ date) ; vides si inconnues. */
  periodStart: string;
  periodEnd: string;
  /** Une compétence par ligne. */
  skills: string;
  includesProject: boolean;
  trainerName: string;
  issuedOn: string;
}

export interface ManualCertificatePayload {
  recipientName: string;
  formationTitle: string;
  durationLabel?: string;
  periodStart?: string;
  periodEnd?: string;
  skills: string[];
  includesProject: boolean;
  trainerName?: string;
  issuedOn?: string;
}

export const MAX_SKILLS = 6;

export const emptyManualCertificate = (today: string): ManualCertificateForm => ({
  recipientName: "", formationTitle: "", durationLabel: "", periodStart: "", periodEnd: "", skills: "",
  includesProject: false, trainerName: "", issuedOn: today,
});

/** Espaces superflus supprimés ; le serveur fait de même, le certificat imprime donc exactement ce qui est affiché ici. */
export const clean = (value: string): string => value.replace(/\s+/g, " ").trim();

/** Une compétence par ligne (le point-virgule est aussi accepté) ; vides et doublons écartés. */
export function parseSkills(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[\n;]+/)) {
    const skill = clean(part);
    const key = skill.toLowerCase();
    if (skill && !seen.has(key)) { seen.add(key); out.push(skill); }
  }
  return out;
}

/** Les caractères que la police du certificat (Helvetica, WinAnsi) sait dessiner : latin avec accents, ponctuation courante. */
const WIN_ANSI_EXTRAS = new Set([
  0x20ac, 0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152, 0x017d, 0x2018, 0x2019,
  0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153, 0x017e, 0x0178,
]);
export const isPrintable = (text: string): boolean =>
  [...text].every((ch) => {
    const code = ch.codePointAt(0) ?? 0;
    return (code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WIN_ANSI_EXTRAS.has(code);
  });

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « 2027-01-05 » devient « 5 janvier 2027 » (sans fuseau horaire : la date saisie est celle qui s'imprime). */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d || m < 1 || m > 12) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export type FormErrors = Partial<Record<keyof ManualCertificateForm, string>>;

/** Erreurs par champ ; vide si la saisie peut être envoyée. `today` : AAAA-MM-JJ. */
export function validateManualCertificate(form: ManualCertificateForm, today: string): FormErrors {
  const errors: FormErrors = {};
  const check = (key: "recipientName" | "formationTitle" | "durationLabel" | "trainerName", label: string, max: number, required: boolean) => {
    const value = clean(form[key]);
    if (!value) { if (required) errors[key] = `${label} est obligatoire.`; return; }
    if (value.length > max) errors[key] = `${label} est trop long (${max} caractères au plus).`;
    else if (!isPrintable(value)) errors[key] = `${label} contient un caractère que le certificat ne sait pas imprimer (lettres latines et accents uniquement).`;
  };
  check("recipientName", "Le nom", 255, true);
  check("formationTitle", "La formation", 255, true);
  check("durationLabel", "La durée", 100, false);
  check("trainerName", "Le nom du formateur", 255, false);

  const skills = parseSkills(form.skills);
  if (skills.length > MAX_SKILLS) errors.skills = `${MAX_SKILLS} compétences au plus (vous en avez saisi ${skills.length}).`;
  else if (skills.some((s) => s.length > 100)) errors.skills = "Une compétence est trop longue (100 caractères au plus).";
  else if (skills.some((s) => !isPrintable(s))) errors.skills = "Une compétence contient un caractère que le certificat ne sait pas imprimer.";

  if (Boolean(form.periodStart) !== Boolean(form.periodEnd)) {
    errors[form.periodStart ? "periodEnd" : "periodStart"] = "Indiquez le début et la fin de la période, ou aucune des deux.";
  } else if (form.periodStart && form.periodEnd < form.periodStart) {
    errors.periodEnd = "La fin ne peut pas précéder le début.";
  }
  if (form.issuedOn && form.issuedOn > today) errors.issuedOn = "La date de délivrance ne peut pas être dans le futur.";
  return errors;
}

/** Ce qui part au serveur : textes nettoyés, champs vides omis. */
export function toPayload(form: ManualCertificateForm): ManualCertificatePayload {
  const optional = (value: string) => clean(value) || undefined;
  return {
    recipientName: clean(form.recipientName),
    formationTitle: clean(form.formationTitle),
    durationLabel: optional(form.durationLabel),
    periodStart: form.periodStart || undefined,
    periodEnd: form.periodEnd || undefined,
    skills: parseSkills(form.skills),
    includesProject: form.includesProject,
    trainerName: optional(form.trainerName),
    issuedOn: form.issuedOn || undefined,
  };
}

/** La phrase imprimée sous le nom, pour la relire avant de délivrer (même construction que le PDF). */
export function printedSentence(form: ManualCertificateForm): string {
  const title = clean(form.formationTitle) || "…";
  const duration = clean(form.durationLabel);
  let text = `pour avoir suivi et validé la formation ${title}`;
  if (duration) text += ` (${duration})`;
  if (form.periodStart && form.periodEnd) text += `, du ${longDate(form.periodStart)} au ${longDate(form.periodEnd)}`;
  return text + (form.includesProject ? ", incluant un projet final évalué." : ".");
}
