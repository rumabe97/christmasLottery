/**
 * A number asked to be added again: a board ticket puts it here and the one add form takes it
 * (TicketForm), so the two separate client components share it without a provider. Each request
 * carries a serial, so asking twice for the same number is still two requests.
 */
export interface RepeatRequest {
  number: string;
  serial: number;
}

export interface RepeatStore {
  subscribe: (listener: () => void) => () => void;
  /** The latest request; undefined until one is made. The same object until the next one. */
  read: () => RepeatRequest | undefined;
  request: (number: string) => void;
}

export function createRepeatStore(): RepeatStore {
  const listeners = new Set<() => void>();
  let latest: RepeatRequest | undefined;

  return {
    subscribe: listener => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    read: () => latest,
    request: number => {
      latest = { number, serial: (latest?.serial ?? 0) + 1 };
      for (const listener of listeners) listener();
    }
  };
}

/** The page's one store: lives as long as the page, never in storage. */
export const repeatTicket = createRepeatStore();
