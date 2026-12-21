'use client';

import { useLayoutEffect, useSyncExternalStore } from 'react';
import { storageSubscription } from './storage-subscription';
import { THEME_STORAGE_KEY, applyTheme, parseTheme } from './theme';
import type { ThemeChoice } from './theme';

const store = storageSubscription(THEME_STORAGE_KEY);

// Storage can refuse (a private window, a full quota): the theme then stays automatic, as the
// inline script does, instead of breaking the page.
function stored(): ThemeChoice {
  try {
    return parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'auto';
  }
}

function choose(choice: ThemeChoice): void {
  try {
    if (choice === 'auto') window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Not kept, but still applied to this page.
  }
  applyTheme(document.documentElement, choice);
  store.notify();
}

/** The theme chosen on this device, and the way to change it; automatic on the server and in the first paint. */
export function useTheme(): { theme: ThemeChoice; choose: (choice: ThemeChoice) => void } {
  const theme = useSyncExternalStore(store.subscribe, stored, () => 'auto' as const);

  // The inline script painted the stored choice; this keeps <html> on it when React resets the
  // root's attributes (the development remount) or another tab changes it. It reads storage,
  // not the hydrating render's automatic placeholder, which would undo the script's work.
  useLayoutEffect(() => {
    applyTheme(document.documentElement, stored());
  }, [theme]);

  return { theme, choose };
}
