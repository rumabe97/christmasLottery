import { describe, expect, it } from 'vitest';
import { parseTickets, serializeTickets, updateTicket } from './ticket-storage';

const ticket = { id: 'a', number: '00042', wagerCents: 2000, donationCents: 100, copies: 1 };

describe('parseTickets', () => {
  it('reads back what was stored', () => {
    expect(parseTickets(serializeTickets([ticket]))).toEqual([ticket]);
  });

  it('reads a ticket stored before donations and copies existed as one slip with no donation', () => {
    const older = JSON.stringify([{ id: 'a', number: '00042', wagerCents: 2000 }]);
    expect(parseTickets(older)).toEqual([{ id: 'a', number: '00042', wagerCents: 2000, donationCents: 0, copies: 1 }]);
  });

  it('is empty for nothing stored, broken JSON or a shape it does not know', () => {
    expect(parseTickets(null)).toEqual([]);
    expect(parseTickets('{not json')).toEqual([]);
    expect(parseTickets(JSON.stringify([{ ...ticket, number: '42' }]))).toEqual([]);
  });
});

describe('updateTicket', () => {
  const other = { id: 'b', number: '12345', wagerCents: 500, donationCents: 0, copies: 1 };

  it('changes the amounts of one ticket where it stands, keeping its id and number', () => {
    const updated = updateTicket([ticket, other], 'a', { wagerCents: 400, donationCents: 100, copies: 3 });
    expect(updated).toEqual([{ ...ticket, wagerCents: 400, copies: 3 }, other]);
  });

  it('leaves the list as it was for a change the engine refuses or an id not there', () => {
    const list = [ticket, other];
    expect(updateTicket(list, 'a', { wagerCents: 0, donationCents: 0, copies: 1 })).toBe(list);
    expect(updateTicket(list, 'gone', { wagerCents: 400, donationCents: 0, copies: 1 })).toBe(list);
  });
});
