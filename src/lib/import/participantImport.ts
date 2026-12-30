/**
 * Lecture de la liste des participants d'une entreprise — fonctions pures. Colonnes : Prénom ; Nom ; E-mail.
 * Seul ce qui manque pour lire le fichier est signalé ici : le serveur vérifie chaque ligne.
 */
import { toRecords } from "./sheet.ts";

export const MAX_PARTICIPANTS = 100;

export interface Participant { firstName: string; lastName: string; email: string }

export interface ParsedParticipants {
  participants: Participant[];
  /** Numéro, dans le fichier, de la ligne de chaque participant. */
  lines: number[];
  error: string | null;
}

const HEADERS = {
  firstName: ["prenom", "prenoms", "first name", "firstname"],
  lastName: ["nom", "nom de famille", "last name", "lastname"],
  email: ["e mail", "email", "mail", "adresse e mail", "adresse email", "adresse mail", "courriel"],
};

export function parseParticipantRows(rows: string[][]): ParsedParticipants {
  const fail = (error: string): ParsedParticipants => ({ participants: [], lines: [], error });
  const { headers, records } = toRecords(rows);
  const find = (names: string[]) => names.find((n) => headers.includes(n));
  const first = find(HEADERS.firstName);
  const last = find(HEADERS.lastName);
  const email = find(HEADERS.email);
  if (!first || !last || !email) return fail("La première ligne doit contenir les colonnes « Prénom », « Nom » et « E-mail ».");
  if (records.length === 0) return fail("Le fichier ne contient aucun participant.");
  if (records.length > MAX_PARTICIPANTS) {
    return fail(`${records.length} participants : ${MAX_PARTICIPANTS} au plus par envoi. Découpez le fichier.`);
  }
  return {
    participants: records.map((r) => ({ firstName: r.cells[first], lastName: r.cells[last], email: r.cells[email] })),
    lines: records.map((r) => r.line),
    error: null,
  };
}
