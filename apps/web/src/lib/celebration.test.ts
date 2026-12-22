import { describe, expect, it } from 'vitest';
import { celebrates } from './celebration';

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
