/**
 * Laboratoire de notebooks (dépôt séparé, servi sur sa propre origine) : reconnaître ses adresses.
 * On compare des ORIGINES (`new URL`), jamais un préfixe de texte : « https://labo.exemple.com.pirate.net »
 * et « https://labo.exemple.com@pirate.net » ne sont pas le laboratoire.
 * Fonctions pures (l'adresse du laboratoire est passée en paramètre) : exécutées telles quelles par `node --test`.
 */

function parse(url: string): URL | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u : null;
  } catch {
    return null;
  }
}

export function isLabUrl(url: string | null | undefined, labUrl: string | null | undefined): boolean {
  if (!url || !labUrl) return false;
  const u = parse(url);
  const lab = parse(labUrl);
  return !!u && !!lab && u.origin === lab.origin;
}

/** Ce qu'ouvre une adresse du laboratoire : un notebook, ou l'atelier SQL (« /sql/?module=M1 »). */
export type LabKind = "notebook" | "atelier";
export const LAB_LABEL: Record<LabKind, string> = { notebook: "Notebook", atelier: "Atelier SQL" };

export function labKind(url: string | null | undefined, labUrl: string | null | undefined): LabKind | null {
  if (!url || !isLabUrl(url, labUrl)) return null;
  return /^\/sql(\/|$)/.test(new URL(url).pathname) ? "atelier" : "notebook";
}

/**
 * Notebook de départ d'une adresse « /ouvrir/M1 » : « /telecharger/M1.ipynb », servi en pièce jointe par le
 * laboratoire. null pour toute autre adresse. Le travail de l'apprenant, lui, se télécharge depuis le notebook.
 */
export function notebookDownloadUrl(url: string | null | undefined, labUrl: string | null | undefined): string | null {
  if (!url || !isLabUrl(url, labUrl)) return null;
  const u = new URL(url);
  const code = /^\/ouvrir\/([A-Za-z0-9]+)\/?$/.exec(u.pathname)?.[1];
  return code ? new URL(`/telecharger/${code}.ipynb`, u.origin).href : null;
}

/** Première ressource d'une leçon qui s'ouvre dans le laboratoire (les ressources verrouillées sont ignorées). */
export function labResource<T extends { url: string | null; lockedUntilQuiz?: boolean }>(
  resources: T[] | undefined, labUrl: string | null | undefined,
): (T & { url: string }) | null {
  return (resources?.find((r) => !r.lockedUntilQuiz && isLabUrl(r.url, labUrl)) as (T & { url: string }) | undefined) ?? null;
}
