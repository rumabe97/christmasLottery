import { runInNewContext } from 'node:vm';

// What the tests of the head scripts share (theme, holding, zones): a root element and a storage
// to run a script against, the way the browser would before the first paint.

/** An element that records its attributes, the way the DOM would. */
export function fakeRoot(initial: Record<string, string> = {}) {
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
export function runHead(script: string, stored: Record<string, string>, storageThrows = false) {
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
