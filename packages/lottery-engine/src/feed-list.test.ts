import { describe, expect, it } from 'vitest';
import { readFeedList } from './feed-list';

describe('readFeedList', () => {
  it('turns euros per series into cents per décimo, keyed by five digits', () => {
    expect(readFeedList({ status: '4', '0': '200', '72480': '4000000' })).toEqual(
      new Map([
        ['00000', 2_000],
        ['72480', 40_000_000]
      ])
    );
  });

  it('skips the year key the 2026 list carries', () => {
    expect(readFeedList({ status: '1', year: '2026', '778': '1000' })).toEqual(new Map([['00778', 10_000]]));
  });

  it.each([
    ['a value with decimals', { status: '1', '42': '12.5' }],
    ['a key that is not a number', { status: '1', abc: '200' }],
    ['a number of six digits', { status: '1', '100000': '200' }],
    ['a value that is a number', { status: '1', '42': 200 }],
    ['not an object', 'list']
  ])('refuses %s', (_, raw) => {
    expect(readFeedList(raw)).toBeNull();
  });
});
