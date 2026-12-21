import { afterEach, describe, expect, it, vi } from 'vitest';
import { storageSubscription } from './storage-subscription';

/** A storage event as another tab sends it. */
function storageEvent(key: string): Event {
  return Object.assign(new Event('storage'), { key });
}

describe('storageSubscription', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('tells its listeners of a write here and of a write to its key in another tab', () => {
    vi.stubGlobal('window', new EventTarget());
    const store = storageSubscription('k');
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.notify();
    window.dispatchEvent(storageEvent('k'));
    window.dispatchEvent(storageEvent('other'));
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    store.notify();
    window.dispatchEvent(storageEvent('k'));
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
