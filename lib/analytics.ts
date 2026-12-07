export type AnalyticsEventName =
  | 'dock_open'
  | 'tray_open'
  | 'cta_whatsapp'
  | 'cta_email_copy'
  | 'cta_instagram'
  | 'cta_call'
  | 'nav_select';

export interface AnalyticsEventPayloadMap {
  dock_open: { from: string; pathname: string };
  tray_open: { pathname: string; service?: string };
  cta_whatsapp: { pathname: string; service?: string };
  cta_email_copy: { pathname: string };
  cta_instagram: { pathname: string };
  cta_call: { pathname: string };
  nav_select: { href: string; label: string };
}

export type AnalyticsListener = <K extends AnalyticsEventName>(
  event: K,
  payload: AnalyticsEventPayloadMap[K],
) => void;

interface WindowWithDataLayer extends Window {
  dataLayer?: Array<Record<string, unknown>>;
}

const listeners = new Set<AnalyticsListener>();

export function subscribeAnalytics(listener: AnalyticsListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function trackEvent<K extends AnalyticsEventName>(
  event: K,
  payload: AnalyticsEventPayloadMap[K],
): void {
  for (const listener of listeners) {
    try {
      listener(event, payload);
    } catch {
      // No-op if a subscriber throws
    }
  }

  if (typeof window === 'undefined') {
    return;
  }

  const win = window as WindowWithDataLayer;
  if (Array.isArray(win.dataLayer)) {
    try {
      win.dataLayer.push({
        event,
        ...payload,
      });
    } catch {
      // Ignore dataLayer push failures
    }
  }
}
