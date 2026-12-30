/**
 * pagination.ts — découpage des listes en pages et chargement complet d'une liste paginée par le serveur.
 * Sans dépendance : testé avec le lanceur de Node.
 */
export const PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = PAGE_SIZES[0];

export interface Page<T> {
  items: T[];
  /** Page demandée, ramenée dans les bornes (0 = première). */
  page: number;
  totalPages: number;
  total: number;
}

export function paginate<T>(items: readonly T[], page: number, size: number): Page<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(0, page), totalPages - 1);
  return { items: items.slice(current * size, (current + 1) * size), page: current, totalPages, total };
}

/** Numéros à proposer : la première, la dernière, la page courante et ses voisines ; « gap » pour les sauts. */
export function pageWindow(page: number, totalPages: number): (number | "gap")[] {
  const wanted = [0, page - 1, page, page + 1, totalPages - 1].filter((p) => p >= 0 && p < totalPages);
  const out: (number | "gap")[] = [];
  let previous = -1;
  for (const p of [...new Set(wanted)].sort((a, b) => a - b)) {
    if (p - previous === 2) out.push(p - 1); // un seul numéro manquant : on l'affiche plutôt que « … »
    else if (p - previous > 2) out.push("gap");
    out.push(p);
    previous = p;
  }
  return out;
}

export interface ServerPage<T> {
  data?: T[] | null;
  pagination?: { totalPages: number } | null;
}

/** Taille demandée au serveur quand on veut la liste entière (recherche et filtres se font ensuite ici). */
export const FETCH_SIZE = 200;
const MAX_FETCHED_PAGES = 50;

/** Charge toutes les pages d'une liste (10 000 éléments au plus) : aucune ligne ne disparaît sans le dire. */
export async function fetchAllPages<T>(load: (page: number, size: number) => Promise<ServerPage<T>>): Promise<T[]> {
  const all: T[] = [];
  for (let page = 0; page < MAX_FETCHED_PAGES; page++) {
    const res = await load(page, FETCH_SIZE);
    all.push(...(res.data ?? []));
    if (!res.pagination || page >= res.pagination.totalPages - 1) break;
  }
  return all;
}
