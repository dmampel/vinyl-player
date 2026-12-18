import { describe, it, expect } from 'vitest';
import { buildTrackInfo } from './metadata';

describe('buildTrackInfo', () => {
  it('prefers the title and artist from the file tags', () => {
    expect(buildTrackInfo('random_file.mp3', { title: 'Tongue', artist: 'Ethel Cain', album: 'Preacher’s Daughter' }))
      .toEqual({ name: 'Tongue', artist: 'Ethel Cain', album: 'Preacher’s Daughter' });
  });

  it('falls back to a cleaned file name when there are no tags', () => {
    expect(buildTrackInfo('TONGUE  - ETHEL CAIN.mp4', {}))
      .toEqual({ name: 'TONGUE - ETHEL CAIN', artist: '', album: '' });
  });

  it('ignores blank tags', () => {
    expect(buildTrackInfo('song.mp3', { title: '   ', artist: ' ' }).name).toBe('song');
  });
});
