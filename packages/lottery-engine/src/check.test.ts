import { describe, expect, it } from 'vitest';
import { checkNumber, perDecimoTotal } from './check';
import { drawWith } from '../scripts/fixtures';

const draw = drawWith({
  first: '12345',
  second: '12399',
  third: '33377',
  fourth: ['50010', '50020'],
  fifth: ['60000', '70000', null, null, null, null, null, null]
});

const total = (number: string, snapshot = draw): number => perDecimoTotal(checkNumber(number, snapshot));

describe('checkNumber — the top prizes', () => {
  it.each([
    ['12345', 'first', 40_000_000],
    ['33377', 'third', 5_000_000],
    ['60000', 'fifth', 600_000]
  ])('%s holds the %s prize', (number, category, cents) => {
    expect(checkNumber(number, draw)[0]).toEqual({ category, perDecimoCents: cents });
  });

  it('gives a fifth prize no hundred', () => {
    expect(checkNumber('60001', draw)).toEqual([]);
  });

  it('gives nothing for an empty draw', () => {
    expect(checkNumber('12345', drawWith({}))).toEqual([]);
  });
});

describe('checkNumber — derived prizes', () => {
  it('gives the approximations on both sides', () => {
    expect(checkNumber('12344', draw).map(line => line.category)).toContain('approx_first');
    expect(checkNumber('12346', draw).map(line => line.category)).toContain('approx_first');
    expect(checkNumber('12398', draw)).toContainEqual({ category: 'approx_second', perDecimoCents: 125_000 });
    expect(checkNumber('33376', draw)).toContainEqual({ category: 'approx_third', perDecimoCents: 96_000 });
  });

  it('wraps the approximations between 99999 and 00000', () => {
    expect(checkNumber('00000', drawWith({ first: '99999' }))).toEqual([{ category: 'approx_first', perDecimoCents: 200_000 }]);
    expect(checkNumber('99999', drawWith({ first: '00000' }))).toEqual([{ category: 'approx_first', perDecimoCents: 200_000 }]);
  });

  it('gives the hundred, ending and refund to others, never to the prize itself', () => {
    expect(checkNumber('12300', draw)).toEqual([
      { category: 'hundred_first', perDecimoCents: 10_000 },
      { category: 'hundred_second', perDecimoCents: 10_000 }
    ]);
    expect(checkNumber('00077', draw)).toEqual([{ category: 'ending_third', perDecimoCents: 10_000 }]);
    expect(checkNumber('00045', draw)).toEqual([
      { category: 'ending_first', perDecimoCents: 10_000 },
      { category: 'refund', perDecimoCents: 2_000 }
    ]);
    expect(checkNumber('00005', draw)).toEqual([{ category: 'refund', perDecimoCents: 2_000 }]);
  });

  it('adds two hundreds of the 4th prizes into one line', () => {
    expect(checkNumber('50030', draw)).toEqual([{ category: 'hundred_fourth', perDecimoCents: 20_000 }]);
    expect(checkNumber('50010', draw)).toEqual([
      { category: 'fourth', perDecimoCents: 2_000_000 },
      { category: 'hundred_fourth', perDecimoCents: 10_000 }
    ]);
  });

  it('adds every category a number wins, in the programme order', () => {
    expect(checkNumber('12346', draw).map(line => line.category)).toEqual(['approx_first', 'hundred_first', 'hundred_second']);
    expect(total('12346')).toBe(220_000);
    expect(checkNumber('12399', draw).map(line => line.category)).toEqual(['second', 'hundred_first']);
    expect(total('12399')).toBe(12_510_000);
  });

  it('adds the pedrea when the snapshot lists the number', () => {
    const withPedrea = drawWith({ first: '12345' }, { pedrea: ['12340'] });
    expect(checkNumber('12340', withPedrea)).toEqual([
      { category: 'pedrea', perDecimoCents: 10_000 },
      { category: 'hundred_first', perDecimoCents: 10_000 }
    ]);
  });
});
