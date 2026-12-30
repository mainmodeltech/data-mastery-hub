/**
 * Mise en forme d'une consigne (projet final, description de leçon) écrite en texte simple : paragraphes, titres
 * (« Livrables : »), listes (- ou 1.), choix lettrés (A. B. C.) et barème. Fonctions pures, aucun HTML.
 *
 * Volontairement pas de Markdown complet : une consigne de SQL contient des « * » qui ne doivent rien mettre en italique.
 */

export interface BriefOption { key: string; title: string | null; text: string }

export type BriefBlock =
  | { t: "p"; text: string }
  | { t: "heading"; text: string }
  | { t: "options"; items: BriefOption[] }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "scale"; label: string; items: { label: string; points: number }[] };

const OPTION = /^([A-H])[.)]\s+(.+)$/;
const BULLET = /^[-*•]\s+(.+)$/;
const NUMBERED = /^\d{1,2}[.)]\s+(.+)$/;
const HEADING = /^[^.!?:]{2,60}\s?:$/;
const SCALE = /^(barème[^:]*):\s*(.+?)\.?$/i;

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** « Réseau d'agents : quels agents soutenir ? » → titre et question ; sans « : » court, tout est le texte. */
function option(key: string, rest: string): BriefOption {
  const sep = rest.indexOf(" : ");
  if (sep > 0 && sep <= 60) return { key, title: rest.slice(0, sep), text: capitalize(rest.slice(sep + 3)) };
  return { key, title: null, text: rest };
}

/** « Barème sur 100 : SQL juste 25, soutenance 10. » → lignes, seulement si chaque élément finit par des points. */
function scale(line: string): BriefBlock | null {
  const m = SCALE.exec(line);
  if (!m) return null;
  const items: { label: string; points: number }[] = [];
  for (const part of m[2].split(",")) {
    const item = /^(.*\D)\s+(\d{1,3})$/.exec(part.trim());
    if (!item) return null;
    items.push({ label: capitalize(item[1].trim()), points: Number(item[2]) });
  }
  return items.length > 1 ? { t: "scale", label: m[1].trim(), items } : null;
}

export function parseBrief(source: string): BriefBlock[] {
  const blocks: BriefBlock[] = [];
  let list: BriefBlock | null = null;

  const lines = source.split(/\r?\n/).map((l) => l.trim());
  lines.forEach((line, i) => {
    if (!line) { list = null; return; }

    const lettered = OPTION.exec(line);
    // Un seul « A. » isolé n'est pas un choix (initiale d'un nom, par exemple)
    const isOption = lettered && (list?.t === "options" || OPTION.test(lines[i + 1] ?? ""));
    const bullet = BULLET.exec(line);
    const numbered = NUMBERED.exec(line);

    if (isOption) {
      if (list?.t !== "options") blocks.push((list = { t: "options", items: [] }));
      list.items.push(option(lettered[1], lettered[2]));
      return;
    }
    if (bullet) {
      if (list?.t !== "ul") blocks.push((list = { t: "ul", items: [] }));
      list.items.push(bullet[1]);
      return;
    }
    if (numbered) {
      if (list?.t !== "ol") blocks.push((list = { t: "ol", items: [] }));
      list.items.push(numbered[1]);
      return;
    }
    list = null;
    blocks.push(scale(line) ?? (HEADING.test(line) ? { t: "heading", text: line.replace(/\s?:$/, "") } : { t: "p", text: line }));
  });
  return blocks;
}

/** Découpe une ligne en texte, `code` et **gras**. */
export function briefInline(line: string): { kind: "text" | "code" | "bold"; value: string }[] {
  return line.split(/(`[^`]+`|\*\*[^*]+\*\*)/).filter(Boolean).map((part) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return { kind: "code", value: part.slice(1, -1) };
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return { kind: "bold", value: part.slice(2, -2) };
    return { kind: "text", value: part };
  });
}
