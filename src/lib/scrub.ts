/**
 * scrub.ts — masque les données personnelles et les liens secrets avant qu'un rapport d'erreur
 * ne quitte le navigateur. Fonctions pures, sans dépendance au paquet de supervision.
 */

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
/** Numéro au format international, ou suite d'au moins 9 chiffres (les dates ne sont pas touchées). */
const PHONE = /\+\d[\d ]{7,}\d|\b\d{9,}\b/g;
/** Le segment qui suit l'un de ces mots est toujours un secret ou un identifiant. */
const SECRET_PARENTS = new Set(["paiement", "certificats", "certificates", "certificate-share", "_certificate-share"]);
const STATIC_FILE = /\.(js|mjs|css|map|png|jpe?g|webp|svg|woff2|json|ico)$/i;
const LOOKS_LIKE_URL = /(?:https?:\/\/|\/)[^\s"'<>()]*/g;

/** Retire la requête et l'ancre, et remplace jetons et identifiants par « :secret ». */
export function scrubUrl(url: string): string {
  const [path] = url.split(/[?#]/);
  const segments = path.split("/");
  return segments
    .map((segment, i) => {
      if (!segment || STATIC_FILE.test(segment)) return segment;
      if (SECRET_PARENTS.has(segments[i - 1])) return ":secret";
      const long = segment.length >= 16 && /\d/.test(segment) && /^[A-Za-z0-9_~.=%-]+$/.test(segment);
      // Un nom de domaine long et chiffré n'est pas un jeton
      return long && segments[i - 1] !== "" ? ":secret" : segment;
    })
    .join("/");
}

export function scrubText(text: string): string {
  return text.replace(LOOKS_LIKE_URL, scrubUrl).replace(EMAIL, "[email]").replace(PHONE, "[numéro]");
}

/** Forme minimale d'un « fil d'Ariane » : ce que l'utilisateur a fait juste avant l'erreur. */
export interface Trail {
  category?: string;
  message?: string;
  data?: Record<string, unknown>;
}

export function scrubTrail<T extends Trail>(trail: T): T | null {
  // Les messages de console peuvent contenir n'importe quelle donnée : on ne les envoie pas
  if (trail.category === "console") return null;
  if (trail.message) {
    // Un clic est décrit par son élément ; les attributs (titre, libellé) peuvent porter un nom de personne
    const message = trail.category?.startsWith("ui.") ? trail.message.replace(/\[[^\]]*\]/g, "") : trail.message;
    trail.message = scrubText(message);
  }
  if (trail.data) {
    for (const key of ["url", "from", "to"]) {
      const value = trail.data[key];
      if (typeof value === "string") trail.data[key] = scrubUrl(value);
    }
  }
  return trail;
}
