/**
 * Adresse du laboratoire de notebooks (ex. https://labo.model-technologie.com), injectée au build.
 * Vide : la fonction est éteinte, une ressource du laboratoire reste un lien ordinaire.
 * La même origine doit figurer dans la CSP du site (variable LABO_ORIGIN du conteneur Nginx).
 */
export const LABO_URL: string = import.meta.env.VITE_LABO_URL ?? "";
