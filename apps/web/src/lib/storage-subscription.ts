/**
 * Listeners for one key of this device's storage: the hooks that keep a value there tell each
 * other when they write it, and another tab writing it is a change here too. Browser only.
 */
export function storageSubscription(key: string): { subscribe: (listener: () => void) => () => void; notify: () => void } {
  const listeners = new Set<() => void>();

  return {
    subscribe: listener => {
      listeners.add(listener);
      const onStorage = (event: StorageEvent): void => {
        if (event.key === key) listener();
      };
      window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', onStorage);
      };
    },
    notify: () => {
      for (const listener of listeners) listener();
    }
  };
}
