/**
 * observability.ts — point d'entrée léger de la supervision. Sans VITE_SENTRY_DSN, rien n'est chargé
 * ni envoyé. Les erreurs survenues avant le chargement du paquet sont gardées puis transmises.
 */
type Send = (error: unknown, componentStack?: string) => void;

const DSN = import.meta.env.VITE_SENTRY_DSN as string | undefined;
const pending: Array<[unknown, string | undefined]> = [];
let send: Send | null = null;

export function reportError(error: unknown, componentStack?: string): void {
  if (!DSN) return;
  if (send) send(error, componentStack);
  else if (pending.length < 10) pending.push([error, componentStack]);
}

export function startObservability(): void {
  if (!DSN || typeof window === "undefined") return;

  const onError = (event: ErrorEvent) => reportError(event.error ?? event.message);
  const onRejection = (event: PromiseRejectionEvent) => reportError(event.reason);
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  const load = () => {
    import("./sentry")
      .then(({ initSentry }) => {
        // Le paquet pose ses propres écouteurs : on retire les nôtres pour ne rien envoyer en double
        window.removeEventListener("error", onError);
        window.removeEventListener("unhandledrejection", onRejection);
        send = initSentry(DSN);
        pending.splice(0).forEach(([error, stack]) => send?.(error, stack));
      })
      .catch(() => {
        /* paquet bloqué (bloqueur de publicité, réseau) : le site fonctionne normalement */
      });
  };
  if (document.readyState === "complete") load();
  else window.addEventListener("load", load, { once: true });
}
