import { describe, it, expect } from 'vitest';
import { createLayoutStorage } from './layoutStorage';

const memoryStorage = () => {
  const data = {};
  return {
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
};

describe('layout storage', () => {
  it('returns the defaults when nothing was saved', () => {
    const layout = createLayoutStorage(memoryStorage());
    expect(layout.load({ widgets: { vinyl: false } })).toEqual({ widgets: { vinyl: false }, positions: {} });
  });

  it('remembers widget positions and visibility', () => {
    const storage = memoryStorage();
    const layout = createLayoutStorage(storage);
    layout.savePosition('vinyl', { x: 10, y: 20 });
    layout.saveWidgets({ vinyl: true });

    const reloaded = createLayoutStorage(storage).load({ widgets: { vinyl: false, playlist: false } });
    expect(reloaded.positions.vinyl).toEqual({ x: 10, y: 20 });
    expect(reloaded.widgets).toEqual({ vinyl: true, playlist: false });
  });

  it('survives corrupted data and storage errors', () => {
    const broken = { getItem: () => '{not json', setItem: () => { throw new Error('quota'); } };
    const layout = createLayoutStorage(broken);
    expect(layout.load({ widgets: {} })).toEqual({ widgets: {}, positions: {} });
    expect(() => layout.savePosition('vinyl', { x: 1, y: 1 })).not.toThrow();
  });
});
