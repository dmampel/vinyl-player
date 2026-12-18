import { describe, it, expect } from 'vitest';
import { describeUploadResult } from './uploadMessages';

const result = (overrides) => ({ added: [], rejected: [], duplicates: [], failed: [], ...overrides });

describe('describeUploadResult', () => {
  it('names a single added track', () => {
    expect(describeUploadResult(result({ added: [{ name: 'Tongue' }] }))).toEqual([
      { type: 'success', text: 'Se agregó “Tongue”' },
    ]);
  });

  it('counts several added tracks', () => {
    expect(describeUploadResult(result({ added: [{ name: 'a' }, { name: 'b' }] }))).toEqual([
      { type: 'success', text: 'Se agregaron 2 canciones' },
    ]);
  });

  it('explains every kind of problem, singular and plural', () => {
    const messages = describeUploadResult(result({
      rejected: [{ name: 'notas.txt' }],
      duplicates: [{ name: 'a.mp3' }, { name: 'b.mp3' }],
      failed: [{ name: 'c.mp3' }],
    }));
    expect(messages).toEqual([
      { type: 'info', text: '2 archivos ya estaban en la playlist' },
      { type: 'warning', text: '“notas.txt” no es un archivo de audio' },
      { type: 'error', text: 'No se pudo guardar “c.mp3”' },
    ]);
  });

  it('pluralises rejected and failed files', () => {
    const messages = describeUploadResult(result({
      rejected: [{ name: 'a.txt' }, { name: 'b.pdf' }],
      duplicates: [{ name: 'a.mp3' }],
      failed: [{ name: 'c.mp3' }, { name: 'd.mp3' }],
    }));
    expect(messages.map(m => m.text)).toEqual([
      '“a” ya estaba en la playlist',
      '2 archivos no son de audio',
      'No se pudieron guardar 2 archivos',
    ]);
  });

  it('returns nothing when nothing happened', () => {
    expect(describeUploadResult(result({}))).toEqual([]);
  });
});
