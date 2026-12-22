import { describe, expect, it } from 'vitest';
import { copiesFacts } from './ticket-copies';

describe('copiesFacts', () => {
  it('shows how many slips and what they all cost, per slip played and donated', () => {
    const facts = copiesFacts({ copies: 3, wagerCents: 2000, donationCents: 100 }, '×{count}', 'es');
    expect(facts?.times).toBe('×3');
    // Intl puts a no-break space before the euro sign.
    expect(facts?.total.replace(/\s/gu, ' ')).toBe('63,00 €');
  });

  it('shows a dash for the total while the amount does not read', () => {
    expect(copiesFacts({ copies: 2, wagerCents: undefined, donationCents: 0 }, '×{count}', 'en')).toEqual({ times: '×2', total: '—' });
  });

  it('shows nothing for one slip or a count the engine refuses', () => {
    for (const copies of [1, 0, 101, 2.5, Number.NaN]) {
      expect(copiesFacts({ copies, wagerCents: 2000, donationCents: 0 }, '×{count}', 'es')).toBeUndefined();
    }
  });
});
