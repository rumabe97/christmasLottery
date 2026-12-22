import { describe, expect, it } from 'vitest';
import { runHead } from './test-head';
import { FOLDED_ATTRIBUTE, ZONES_SCRIPT, ZONES_STORAGE_KEY, foldedZones, isOpen, markWithout, parseZones, withChoice } from './zones';

describe('parseZones', () => {
  it('reads the yes or no of each zone it knows', () => {
    expect(parseZones('{"board":false,"manual":true}')).toEqual({ board: false, manual: true });
  });

  it('drops a key that is not a yes or no, and one it does not know, keeping the rest', () => {
    expect(parseZones('{"board":"no","charts":false,"sidebar":false}')).toEqual({ charts: false });
  });

  it.each([null, '', '[oops', '[false]', '"board"', 'null', '42'])('reads %j as no choice', raw => {
    expect(parseZones(raw)).toEqual({});
  });
});

describe('isOpen', () => {
  it('opens every zone on a first visit but entering prizes by hand', () => {
    expect(isOpen({}, 'prizes')).toBe(true);
    expect(isOpen({}, 'manual')).toBe(false);
  });

  it('follows the choice once there is one', () => {
    expect(isOpen({ prizes: false }, 'prizes')).toBe(false);
    expect(isOpen({ manual: true }, 'manual')).toBe(true);
  });
});

describe('withChoice', () => {
  it('changes one zone and keeps the others', () => {
    expect(withChoice({ board: false }, 'charts', false)).toEqual({ board: false, charts: false });
  });
});

describe('foldedZones', () => {
  it('lists the zones closed where the server draws them open, in page order', () => {
    expect(foldedZones({ form: false, board: false, manual: false })).toEqual(['board', 'form']);
    expect(foldedZones({})).toEqual([]);
  });
});

describe('markWithout', () => {
  it('takes one zone off the mark and keeps the others waiting', () => {
    expect(markWithout('prizes board charts', 'board')).toBe('prizes charts');
  });

  it.each([
    ['the last zone on it', 'board'],
    ['no mark', null],
    ['an empty mark', '']
  ])('leaves nothing with %s', (_, mark) => {
    expect(markWithout(mark, 'board')).toBeNull();
  });

  it('leaves a mark without the zone as it was', () => {
    expect(markWithout('charts form', 'board')).toBe('charts form');
  });
});

describe('ZONES_SCRIPT', () => {
  const run = (value: string | undefined, storageThrows = false) =>
    runHead(ZONES_SCRIPT, value === undefined ? {} : { [ZONES_STORAGE_KEY]: value }, storageThrows);

  it('marks before the first paint what applyFolded would', () => {
    const value = '{"board":false,"charts":"x","form":false,"manual":false}';
    expect(run(value)).toEqual({ [FOLDED_ATTRIBUTE]: foldedZones(parseZones(value)).join(' ') });
  });

  it.each([
    ['nothing stored', undefined],
    ['everything open', '{"board":true,"manual":true}'],
    ['not an object', '[false]'],
    ['not JSON', '{oops'],
    ['null', 'null']
  ])('leaves the server layout with %s', (_, value) => {
    expect(run(value)).toEqual({});
  });

  it('survives storage that throws', () => {
    expect(run('{"board":false}', true)).toEqual({});
  });
});
