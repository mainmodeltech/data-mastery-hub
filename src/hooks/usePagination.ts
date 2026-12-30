/**
 * usePagination — pagine une liste déjà chargée et fournit les réglages de `<Pager />`.
 *
 *   const paged = usePagination(visible, { resetKey: `${query}|${filter}` });
 *   paged.items.map(…)            <Pager {...paged.pager} />
 */
import { useState } from "react";

import { DEFAULT_PAGE_SIZE, paginate } from "@/lib/pagination";

interface Options {
  /** Recherche, filtres, tri : quand cette valeur change, on revient à la première page. */
  resetKey?: string;
  /** Nom sous lequel retrouver la page en revenant d'un écran de détail (le temps de la session du navigateur). */
  remember?: string;
}

function recall(remember: string | undefined, key: string): number {
  if (!remember) return 0;
  try {
    const saved = JSON.parse(sessionStorage.getItem(`page:${remember}`) ?? "null");
    return saved?.key === key ? saved.page : 0;
  } catch {
    return 0;
  }
}

export function usePagination<T>(items: readonly T[], { resetKey = "", remember }: Options = {}) {
  const [size, setSize] = useState<number>(DEFAULT_PAGE_SIZE);
  const [position, setPosition] = useState(() => ({ key: resetKey, page: recall(remember, resetKey) }));
  const paged = paginate(items, position.key === resetKey ? position.page : 0, size);

  const goTo = (page: number) => {
    setPosition({ key: resetKey, page });
    if (remember) sessionStorage.setItem(`page:${remember}`, JSON.stringify({ key: resetKey, page }));
  };

  return {
    items: paged.items,
    pager: {
      page: paged.page,
      totalPages: paged.totalPages,
      totalElements: paged.total,
      pageSize: size,
      onChange: goTo,
      onPageSizeChange: (next: number) => { setSize(next); goTo(0); },
    },
  };
}
