// Pure helpers for the track library and playback order. No DOM, no React: easy to test.

const AUDIO_EXTENSIONS = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|weba|webm|mp4)$/i;
// <audio> plays the sound track of these video containers just fine.
const PLAYABLE_VIDEO_TYPES = ['video/mp4', 'video/webm'];

export const isAudioFile = (f) =>
  f.type.startsWith('audio/') || PLAYABLE_VIDEO_TYPES.includes(f.type) || AUDIO_EXTENSIONS.test(f.name);

/** Identity of a file for duplicate detection: same name and same size. */
export const fileKey = (f) => `${f.name}::${f.size}`;

/**
 * Splits incoming files into the ones to add, the non-audio ones and the duplicates
 * (already in the library, or repeated within the same batch).
 */
export const splitNewFiles = (files, existingTracks) => {
  const seen = new Set(existingTracks.map(t => t.key).filter(Boolean));
  const accepted = [];
  const rejected = [];
  const duplicates = [];

  for (const f of files) {
    if (!isAudioFile(f)) {
      rejected.push(f);
      continue;
    }
    const key = fileKey(f);
    if (seen.has(key)) {
      duplicates.push(f);
      continue;
    }
    seen.add(key);
    accepted.push(f);
  }

  return { accepted, rejected, duplicates };
};

const DOWNLOADER_PREFIX = /^(YTSave\.to|y2mate\.(com|is)|SaveFrom\.net|ssyoutube\.com)[ _-]+/i;
const YOUTUBE_MEDIA_ID = /^YouTube_Media_[A-Za-z0-9_-]{11}_/;
const QUALITY_SUFFIX = /(_\d{3})?[ _-]\d{3,4}p$/i;
const COPY_SUFFIX = /\s*\(\d+\)$/;

/** Turns a file name into something readable for the playlist. */
export const cleanTrackName = (fileName) => {
  let name = fileName.replace(/\.[^/.]+$/, '');
  name = name.replace(COPY_SUFFIX, '');
  name = name.replace(DOWNLOADER_PREFIX, '');
  name = name.replace(YOUTUBE_MEDIA_ID, '');
  name = name.replace(QUALITY_SUFFIX, '');

  // Slug-like names ("SONG-ARTIST_NAME") use - and _ as separators.
  name = name.includes(' ') ? name.replace(/_/g, ' ') : name.replace(/[_-]+/g, ' ');

  const cleaned = name.replace(/\s+/g, ' ').trim();
  return cleaned || fileName;
};

/**
 * Index of the track to play next.
 * - auto: true when the current track ended on its own (repeat rules apply);
 *   false when the user pressed "next" (always moves on).
 * - repeat: 'off' | 'all' | 'one'
 * Returns -1 when playback should stop.
 */
export const getNextIndex = ({ current, length, shuffle = false, repeat = 'all', auto = false, random = Math.random }) => {
  if (length <= 0) return -1;
  if (auto && repeat === 'one') return Math.max(current, 0);

  if (shuffle && length > 1) {
    const candidates = [];
    for (let i = 0; i < length; i++) if (i !== current) candidates.push(i);
    return candidates[Math.floor(random() * candidates.length)];
  }

  const next = current + 1;
  if (next < length) return next;
  return auto && repeat === 'off' ? -1 : 0;
};

export const getPrevIndex = ({ current, length }) => {
  if (length <= 0) return -1;
  return current - 1 < 0 ? length - 1 : current - 1;
};

/**
 * Which track is "current": the selected one, followed by id so reordering doesn't change it.
 * If it was removed, the one now sitting at its old position (or the last one).
 */
export const resolveCurrentIndex = (tracks, selected) => {
  if (!tracks.length) return -1;
  const byId = tracks.findIndex(t => t.id === selected.id);
  if (byId >= 0) return byId;
  return Math.min(Math.max(selected.index, 0), tracks.length - 1);
};

/** Sorts items by a saved list of ids; items missing from it go last, in their original order. */
export const sortByOrder = (items, order) => {
  if (!order?.length) return items;
  const byId = new Map(items.map(t => [t.id, t]));
  const sorted = order.map(id => byId.get(id)).filter(Boolean);
  const placed = new Set(sorted);
  return [...sorted, ...items.filter(t => !placed.has(t))];
};
