import { cleanTrackName } from './tracks';

const clean = (value) => (typeof value === 'string' ? value.trim() : '');

/** Decides what to show for a track: its tags when present, otherwise a cleaned file name. */
export const buildTrackInfo = (fileName, tags = {}) => ({
  name: clean(tags.title) || cleanTrackName(fileName),
  artist: clean(tags.artist),
  album: clean(tags.album),
});

/**
 * Reads ID3 / MP4 tags and the embedded cover from a file.
 * Never throws: a file without readable tags just returns {}.
 */
export const readTags = async (file) => {
  try {
    // Loaded on demand so the parser is not in the initial bundle.
    const { parseBlob, selectCover } = await import('music-metadata');
    const { common } = await parseBlob(file, { duration: false, skipPostHeaders: true });
    const picture = selectCover(common.picture);
    return {
      title: common.title,
      artist: common.artist,
      album: common.album,
      cover: picture ? new Blob([picture.data], { type: picture.format }) : null,
    };
  } catch (error) {
    console.warn(`Could not read tags from "${file.name}":`, error);
    return {};
  }
};
