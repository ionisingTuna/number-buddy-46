import { sanitizeErrorEvent } from './monitoring-event.js';

let sdkPromise;

export function reportSentryBoundaryError(error) {
  const dsn = import.meta.env.VITE_NUMBER_BUDDY_SENTRY_DSN?.trim();
  if (import.meta.env.SSR || !import.meta.env.PROD || import.meta.env.VITE_NUMBER_BUDDY_SENTRY_ENABLED !== 'true' ||
      !dsn || typeof window === 'undefined' || window.location.protocol !== 'https:' ||
      !(error instanceof Error)) return;

  sdkPromise ??= import('@sentry/browser').then((sdk) => {
    sdk.init({
      dsn,
      environment: import.meta.env.VITE_NUMBER_BUDDY_SENTRY_ENVIRONMENT || 'production',
      defaultIntegrations: false,
      sendDefaultPii: false,
      enableLogs: false,
      tracesSampleRate: 0,
      beforeSend: (event) => sanitizeErrorEvent(event, window.location.origin,
        new URL(/* @vite-ignore */ '.', import.meta.url).pathname),
    });
    return sdk;
  });
  void sdkPromise.then((sdk) => sdk.captureException(error)).catch(() => {
    // Optional reporting must not affect rendering the recovery screen.
  });
}
