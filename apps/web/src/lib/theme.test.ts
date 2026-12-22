import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { HEAD_SCRIPT, HOLDING_SCRIPT } from './holding';
import { THEME_CHOICES, THEME_SCRIPT, THEME_STORAGE_KEY, applyTheme, parseTheme, themeAttributes } from './theme';
import { STORAGE_KEY } from './ticket-storage';
import type { ThemeChoice } from './theme';

/** An element that records its attributes, the way the DOM would. */
function fakeRoot(initial: Record<string, string> = {}) {
  const attributes = new Map(Object.entries(initial));
  return {
    attributes,
    setAttribute: (name: string, value: string) => {
      attributes.set(name, value);
    },
    removeAttribute: (name: string) => {
      attributes.delete(name);
    }
  };
}

/** Runs a head script against what storage holds, as the browser would before the first paint. */
function runHead(script: string, stored: Record<string, string>, storageThrows = false) {
  const root = fakeRoot();
  const localStorage = {
    getItem: (key: string) => {
      if (storageThrows) throw new Error('blocked');
      return stored[key] ?? null;
    }
  };
  runInNewContext(script, { localStorage, document: { documentElement: root } });
  return Object.fromEntries(root.attributes);
}

function runScript(stored: string | null, storageThrows = false) {
  return runHead(THEME_SCRIPT, stored === null ? {} : { [THEME_STORAGE_KEY]: stored }, storageThrows);
}

const held = JSON.stringify([{ id: 'a', number: '79432', wagerCents: 2000 }]);

describe('parseTheme', () => {
  it.each(THEME_CHOICES)('reads %s', choice => {
    expect(parseTheme(choice)).toBe(choice);
  });

  it.each([null, '', 'sepia', 'Dark', '"dark"', 'toString'])('reads %j as automatic', raw => {
    expect(parseTheme(raw)).toBe('auto');
  });
});

describe('themeAttributes', () => {
  it.each([
    ['auto', {}],
    ['light', { 'data-scheme': 'light' }],
    ['dark', { 'data-scheme': 'dark' }],
    ['christmas', { 'data-theme': 'christmas' }]
  ] as [ThemeChoice, Record<string, string>][])('%s sets %j', (choice, expected) => {
    expect(themeAttributes(choice)).toEqual(expected);
  });
});

describe('applyTheme', () => {
  it('sets what the choice asks for and clears what the last one left', () => {
    const root = fakeRoot({ 'data-scheme': 'dark', lang: 'es' });
    applyTheme(root, 'christmas');
    expect(Object.fromEntries(root.attributes)).toEqual({ 'data-theme': 'christmas', lang: 'es' });
    applyTheme(root, 'light');
    expect(Object.fromEntries(root.attributes)).toEqual({ 'data-scheme': 'light', lang: 'es' });
    applyTheme(root, 'auto');
    expect(Object.fromEntries(root.attributes)).toEqual({ lang: 'es' });
  });
});

describe('the inline script', () => {
  it.each(THEME_CHOICES)('paints %s as the hook does', choice => {
    expect(runScript(choice)).toEqual(themeAttributes(choice));
  });

  it.each([null, 'sepia', 'toString', '__proto__', 'constructor'])('leaves the device in charge for %j', stored => {
    expect(runScript(stored)).toEqual({});
  });

  it('survives storage that throws', () => {
    expect(runScript('dark', true)).toEqual({});
  });
});

describe('the holding script', () => {
  it('marks a device that holds at least one ticket', () => {
    expect(runHead(HOLDING_SCRIPT, { [STORAGE_KEY]: held })).toEqual({ 'data-holding': '' });
  });

  it.each([
    ['nothing stored', undefined],
    ['an empty list', '[]'],
    ['not a list', '{"a":1}'],
    ['not JSON', '[oops'],
    ['a bare string', '"79432"']
  ])('leaves a first visit alone with %s', (_, value) => {
    expect(runHead(HOLDING_SCRIPT, value === undefined ? {} : { [STORAGE_KEY]: value })).toEqual({});
  });

  it('survives storage that throws', () => {
    expect(runHead(HOLDING_SCRIPT, { [STORAGE_KEY]: held }, true)).toEqual({});
  });

  it('runs beside the theme script, each setting its own whatever the other finds', () => {
    expect(runHead(HEAD_SCRIPT, { [THEME_STORAGE_KEY]: 'dark', [STORAGE_KEY]: held })).toEqual({
      'data-scheme': 'dark',
      'data-holding': ''
    });
    expect(runHead(HEAD_SCRIPT, { [STORAGE_KEY]: held })).toEqual({ 'data-holding': '' });
    expect(runHead(HEAD_SCRIPT, { [THEME_STORAGE_KEY]: 'christmas' })).toEqual({ 'data-theme': 'christmas' });
  });
});
