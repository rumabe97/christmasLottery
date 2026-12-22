import { describe, expect, it, vi } from 'vitest';
import { createRepeatStore, repeatTicket } from './repeat-ticket';

describe('createRepeatStore', () => {
  it('holds nothing until a number is asked for', () => {
    expect(createRepeatStore().read()).toBeUndefined();
  });

  it('tells its listeners of each request, the same number twice included', () => {
    const store = createRepeatStore();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.request('07214');
    const first = store.read();
    store.request('07214');
    const second = store.read();

    expect(first).toEqual({ number: '07214', serial: 1 });
    expect(second).toEqual({ number: '07214', serial: 2 });
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    store.request('12345');
    expect(listener).toHaveBeenCalledTimes(2);
    expect(store.read()).toEqual({ number: '12345', serial: 3 });
  });

  it('returns the same request while nothing new is asked, as useSyncExternalStore needs', () => {
    const store = createRepeatStore();
    store.request('00001');
    expect(store.read()).toBe(store.read());
  });

  it('keeps one store for the page', () => {
    expect(repeatTicket.read()).toBeUndefined();
  });
});
