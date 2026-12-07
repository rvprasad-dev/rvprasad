'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { DeliverableId } from '@/data/portfolio';

export type IslandNotificationTone = 'purple' | 'cherry' | 'champagne';

export interface IslandNotification {
  readonly id: number;
  readonly text: string;
  readonly tone: IslandNotificationTone;
}

interface IslandContextValue {
  readonly notification: IslandNotification | null;
  readonly notify: (text: string, tone?: IslandNotificationTone) => void;
  readonly dismissNotification: () => void;
  readonly requestedDeliverable: DeliverableId;
  readonly requestDeliverable: (deliverable: DeliverableId) => void;
  readonly previewCursorActive: boolean;
  readonly setPreviewCursorActive: (active: boolean) => void;
}

const IslandContext = createContext<IslandContextValue | null>(null);

const NOTIFICATION_DURATION_MS = 2000;

export function IslandProvider({ children }: { readonly children: ReactNode }) {
  const [notification, setNotification] = useState<IslandNotification | null>(
    null,
  );
  const [requestedDeliverable, setRequestedDeliverable] =
    useState<DeliverableId>('full-stack');
  const [previewCursorActive, setPreviewCursorActive] = useState(false);
  const timerRef = useRef<number | null>(null);
  const idCounterRef = useRef(0);

  const dismissNotification = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setNotification(null);
  }, []);

  const notify = useCallback(
    (text: string, tone: IslandNotificationTone = 'purple') => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      idCounterRef.current += 1;
      setNotification({
        id: idCounterRef.current,
        text,
        tone,
      });

      timerRef.current = window.setTimeout(() => {
        setNotification(null);
        timerRef.current = null;
      }, NOTIFICATION_DURATION_MS);
    },
    [],
  );

  const requestDeliverable = useCallback((deliverable: DeliverableId) => {
    setRequestedDeliverable(deliverable);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const value = useMemo<IslandContextValue>(
    () => ({
      notification,
      notify,
      dismissNotification,
      requestedDeliverable,
      requestDeliverable,
      previewCursorActive,
      setPreviewCursorActive,
    }),
    [
      notification,
      notify,
      dismissNotification,
      requestedDeliverable,
      requestDeliverable,
      previewCursorActive,
    ],
  );

  return (
    <IslandContext.Provider value={value}>{children}</IslandContext.Provider>
  );
}

export function useIsland(): IslandContextValue {
  const ctx = useContext(IslandContext);
  if (!ctx) {
    throw new Error('useIsland must be used within an IslandProvider');
  }
  return ctx;
}
