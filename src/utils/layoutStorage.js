const KEY = 'vinyl-player:layout';

/** Persists where each widget is and which ones are open. Storage is injected so it can be tested. */
export const createLayoutStorage = (storage) => {
  const read = () => {
    try {
      return JSON.parse(storage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  };

  const write = (patch) => {
    try {
      storage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
    } catch {
      // Private mode or full storage: the layout just won't be remembered.
    }
  };

  return {
    load: (defaults) => {
      const saved = read();
      return {
        widgets: { ...defaults.widgets, ...saved.widgets },
        positions: saved.positions || {},
      };
    },
    savePosition: (id, position) => write({ positions: { ...read().positions, [id]: position } }),
    saveWidgets: (widgets) => write({ widgets }),
  };
};

export const layoutStorage = createLayoutStorage(
  typeof window !== 'undefined' ? window.localStorage : { getItem: () => null, setItem: () => {} }
);
