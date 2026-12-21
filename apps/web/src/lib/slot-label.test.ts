import { describe, expect, it } from 'vitest';
import { slotLabel } from './slot-label';

const labels = {
  first: 'Primer premio',
  second: 'Segundo premio',
  third: 'Tercer premio',
  fourth: 'Cuarto premio {n}',
  fifth: 'Quinto premio {n}'
};

describe('slotLabel', () => {
  it('names the single prizes and numbers the repeated ones', () => {
    expect(slotLabel('first', labels)).toBe('Primer premio');
    expect(slotLabel('third', labels)).toBe('Tercer premio');
    expect(slotLabel('fourth2', labels)).toBe('Cuarto premio 2');
    expect(slotLabel('fifth8', labels)).toBe('Quinto premio 8');
  });
});
