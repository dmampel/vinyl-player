import { describe, it, expect } from 'vitest';
import {
  isAudioFile,
  fileKey,
  splitNewFiles,
  cleanTrackName,
  getNextIndex,
  getPrevIndex,
  sortByOrder,
  resolveCurrentIndex,
} from './tracks';

const file = (name, type = '', size = 100) => ({ name, type, size });

describe('isAudioFile', () => {
  it('accepts audio mime types', () => {
    expect(isAudioFile(file('a.mp3', 'audio/mpeg'))).toBe(true);
  });

  it('accepts playable video containers (mp4/webm)', () => {
    expect(isAudioFile(file('a.mp4', 'video/mp4'))).toBe(true);
    expect(isAudioFile(file('a.webm', 'video/webm'))).toBe(true);
  });

  it('falls back to the extension when the mime type is empty', () => {
    expect(isAudioFile(file('song.FLAC', ''))).toBe(true);
    expect(isAudioFile(file('song.m4a', ''))).toBe(true);
  });

  it('rejects anything else', () => {
    expect(isAudioFile(file('notes.txt', 'text/plain'))).toBe(false);
    expect(isAudioFile(file('clip.avi', 'video/x-msvideo'))).toBe(false);
  });
});

describe('splitNewFiles', () => {
  it('separates accepted, non-audio and duplicate files', () => {
    const existing = [{ key: fileKey(file('a.mp3', 'audio/mpeg', 10)) }];
    const incoming = [
      file('a.mp3', 'audio/mpeg', 10), // already in the playlist
      file('b.mp3', 'audio/mpeg', 20),
      file('b.mp3', 'audio/mpeg', 20), // duplicated inside the same drop
      file('notes.txt', 'text/plain', 5),
    ];

    const { accepted, rejected, duplicates } = splitNewFiles(incoming, existing);

    expect(accepted.map(f => f.name)).toEqual(['b.mp3']);
    expect(rejected.map(f => f.name)).toEqual(['notes.txt']);
    expect(duplicates.map(f => f.name)).toEqual(['a.mp3', 'b.mp3']);
  });

  it('treats same name with different size as a different file', () => {
    const existing = [{ key: fileKey(file('a.mp3', 'audio/mpeg', 10)) }];
    const { accepted } = splitNewFiles([file('a.mp3', 'audio/mpeg', 11)], existing);
    expect(accepted).toHaveLength(1);
  });
});

describe('cleanTrackName', () => {
  it('drops the extension', () => {
    expect(cleanTrackName('My Song.mp3')).toBe('My Song');
  });

  it('cleans downloader prefixes, ids, quality tags and underscores', () => {
    expect(
      cleanTrackName('YTSave.to_YouTube_Media__QIhs1fIFAI_TONGUE-ETHEL-CAIN-SUB-ESPAÑOL_001_1080p (1).mp4')
    ).toBe('TONGUE ETHEL CAIN SUB ESPAÑOL');
  });

  it('collapses repeated spaces', () => {
    expect(cleanTrackName('TONGUE  - ETHEL CAIN.mp4')).toBe('TONGUE - ETHEL CAIN');
  });
});

describe('getNextIndex', () => {
  it('advances by one', () => {
    expect(getNextIndex({ current: 0, length: 3 })).toBe(1);
  });

  it('wraps around at the end when repeat is "all"', () => {
    expect(getNextIndex({ current: 2, length: 3, repeat: 'all' })).toBe(0);
  });

  it('stops (-1) at the end when repeat is "off" and the track ended on its own', () => {
    expect(getNextIndex({ current: 2, length: 3, repeat: 'off', auto: true })).toBe(-1);
  });

  it('still wraps when the user presses next manually with repeat "off"', () => {
    expect(getNextIndex({ current: 2, length: 3, repeat: 'off' })).toBe(0);
  });

  it('stays on the same track with repeat "one" when it ended on its own', () => {
    expect(getNextIndex({ current: 1, length: 3, repeat: 'one', auto: true })).toBe(1);
  });

  it('picks a different random track when shuffling', () => {
    const random = () => 0.99; // highest candidate
    expect(getNextIndex({ current: 2, length: 3, shuffle: true, random })).toBe(1);
    expect(getNextIndex({ current: 0, length: 3, shuffle: true, random: () => 0 })).toBe(1);
  });

  it('returns -1 for an empty playlist', () => {
    expect(getNextIndex({ current: -1, length: 0 })).toBe(-1);
  });
});

describe('getPrevIndex', () => {
  it('goes back one and wraps to the end', () => {
    expect(getPrevIndex({ current: 1, length: 3 })).toBe(0);
    expect(getPrevIndex({ current: 0, length: 3 })).toBe(2);
  });
});

describe('resolveCurrentIndex', () => {
  const tracks = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  it('follows the selected track by id, wherever it moved', () => {
    expect(resolveCurrentIndex(tracks, { id: 'c', index: 0 })).toBe(2);
  });

  it('falls back to the first track when nothing was selected yet', () => {
    expect(resolveCurrentIndex(tracks, { id: null, index: 0 })).toBe(0);
  });

  it('takes the neighbour in the same position when the selected track was removed', () => {
    expect(resolveCurrentIndex([{ id: 'a' }, { id: 'c' }], { id: 'b', index: 1 })).toBe(1);
    expect(resolveCurrentIndex([{ id: 'a' }], { id: 'c', index: 2 })).toBe(0);
  });

  it('returns -1 for an empty playlist', () => {
    expect(resolveCurrentIndex([], { id: 'a', index: 0 })).toBe(-1);
  });
});

describe('sortByOrder', () => {
  it('sorts by the saved order and appends unknown items', () => {
    const items = [{ id: 1 }, { id: 2 }, { id: 3 }];
    expect(sortByOrder(items, [3, 1]).map(t => t.id)).toEqual([3, 1, 2]);
  });

  it('ignores ids that no longer exist and keeps items when there is no order', () => {
    const items = [{ id: 1 }, { id: 2 }];
    expect(sortByOrder(items, [9, 2]).map(t => t.id)).toEqual([2, 1]);
    expect(sortByOrder(items, undefined).map(t => t.id)).toEqual([1, 2]);
  });
});
