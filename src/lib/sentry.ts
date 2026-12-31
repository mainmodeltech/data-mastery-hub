/**
 * sentry.ts — envoi des erreurs du site. Chargé à part (import dynamique) pour ne pas alourdir
 * la première page, et seulement quand VITE_SENTRY_DSN est défini à la construction.
 * Aucun suivi de navigation, aucun enregistrement d'écran : uniquement les erreurs.
 */
import { captureException, init, withScope, type ErrorEvent } from "@sentry/react";
import { scrubText, scrubTrail, scrubUrl } from "./scrub";

function environment(host: string): string {
  if (host === "localhost" || host === "127.0.0.1") return "development";
  return host.startsWith("staging.") ? "staging" : "production";
}

function clean(event: ErrorEvent): ErrorEvent {
  delete event.user;
  if (event.request) {
    const agent = event.request.headers?.["User-Agent"];
    event.request = {
      url: event.request.url && scrubUrl(event.request.url),
      headers: agent ? { "User-Agent": agent } : undefined,
    };
  }
  if (event.message) event.message = scrubText(event.message);
  if (event.transaction) event.transaction = scrubUrl(event.transaction);
  for (const exception of event.exception?.values ?? []) {
    if (exception.value) exception.value = scrubText(exception.value);
    for (const frame of exception.stacktrace?.frames ?? []) {
      if (frame.filename) frame.filename = scrubUrl(frame.filename);
    }
  }
  return event;
}

export function initSentry(dsn: string): (error: unknown, componentStack?: string) => void {
  init({
    dsn,
    environment: environment(window.location.hostname),
    // Tout ce que le paquet collecte par défaut est coupé
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
    },
    beforeSend: clean,
    beforeBreadcrumb: scrubTrail,
    // Bruits du navigateur et des extensions, sans rapport avec le site
    ignoreErrors: ["ResizeObserver loop", "Non-Error promise rejection captured"],
    denyUrls: [/^chrome-extension:\/\//, /^moz-extension:\/\//],
  });

  return (error, componentStack) => {
    withScope((scope) => {
      if (componentStack) scope.setContext("react", { componentStack });
      captureException(error);
    });
  };
}
