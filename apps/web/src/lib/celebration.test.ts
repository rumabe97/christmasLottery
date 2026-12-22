import type { TicketState } from '@christmas-lottery/lottery-engine';
import { describe, expect, it } from 'vitest';
import { celebrates, watchedState } from './celebration';

/** What a ticket's board does over a sequence of renders: how many bursts it plays. */
function bursts(frames: readonly [TicketState | undefined, boolean][]): number {
  let seen: TicketState | undefined;
  let count = 0;
  for (const [state, feedRead] of frames) {
    const watched = watchedState(state, feedRead);
    if (watched !== seen) {
      if (celebrates(seen, watched)) count++;
      seen = watched;
    }
  }
  return count;
}

describe('celebrates', () => {
  it('celebrates a number this page saw waiting and then win', () => {
    expect(celebrates('pending', 'won')).toBe(true);
    expect(celebrates('unknown', 'won')).toBe(true);
  });

  it('never celebrates on a reload: the first result read is already a win', () => {
    expect(celebrates(undefined, 'won')).toBe(false);
  });

  it('does not celebrate a win again, nor anything that is not a win', () => {
    expect(celebrates('won', 'won')).toBe(false);
    expect(celebrates('pending', 'nothing')).toBe(false);
    expect(celebrates('pending', 'pending')).toBe(false);
  });
});

describe('watchedState', () => {
  it('watches nothing until the feed has answered', () => {
    expect(watchedState('pending', false)).toBeUndefined();
    expect(watchedState('pending', true)).toBe('pending');
  });

  it('does not burst on a reload with prizes typed by hand: pending from them, then won from the feed', () => {
    expect(
      bursts([
        [undefined, false],
        ['pending', false],
        ['won', true]
      ])
    ).toBe(0);
  });

  it('bursts once for a win watched after the feed answered', () => {
    expect(
      bursts([
        ['pending', true],
        ['won', true],
        ['won', true]
      ])
    ).toBe(1);
  });

  it('bursts for a prize typed by hand once the feed has spoken, even when it is down', () => {
    expect(
      bursts([
        ['pending', true],
        ['won', true]
      ])
    ).toBe(1);
  });
});
