/**
 * Purge des copies hors ligne : la fonction « regarder hors ligne » a été retirée (une vidéo copiée sur l'appareil resterait lisible
 * même après la suspension d'un accès pour impayé). Les copies déjà enregistrées par les apprenants sont supprimées une fois, au
 * chargement du site. Ce nettoyage pourra être retiré quand tous les appareils auront été visités (quelques semaines).
 */
const OFFLINE_CACHE = "mt-offline-v1";
const OFFLINE_META_KEY = "mt-offline-meta";

export async function purgeOfflineCopies(): Promise<void> {
  try {
    if (typeof caches !== "undefined") await caches.delete(OFFLINE_CACHE);
  } catch { /* stockage indisponible : rien à purger */ }
  try {
    localStorage.removeItem(OFFLINE_META_KEY);
  } catch { /* idem */ }
}
