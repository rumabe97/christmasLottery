import { describe, expect, it } from 'vitest';
import { parseTickets, serializeTickets } from './ticket-storage';

const ticket = { id: 'a', number: '00042', wagerCents: 2000 };

describe('parseTickets', () => {
  it('reads back what was stored', () => {
    expect(parseTickets(serializeTickets([ticket]))).toEqual([ticket]);
  });

  it('is empty for nothing stored, broken JSON or a shape it does not know', () => {
    expect(parseTickets(null)).toEqual([]);
    expect(parseTickets('{not json')).toEqual([]);
    expect(parseTickets(JSON.stringify([{ ...ticket, number: '42' }]))).toEqual([]);
  });
});
