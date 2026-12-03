'use client';

import { useSyncExternalStore } from 'react';

/** True only after client hydration — safe for enabling browser-only fetches. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
