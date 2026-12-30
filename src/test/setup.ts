// Recent Node versions define their own localStorage, which hides the
// jsdom one and does not work without a backing file. Use jsdom's.
const { jsdom } = globalThis as unknown as {
  jsdom: { window: { localStorage: Storage } };
};
Object.defineProperty(globalThis, "localStorage", {
  value: jsdom.window.localStorage,
  configurable: true,
});

export {};
