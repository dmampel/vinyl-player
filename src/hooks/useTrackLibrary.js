import { useCallback, useEffect, useRef, useState } from 'react';
import { getAllTracks, saveTrack, deleteTrack, clearAllTracks, savePlaylistOrder, getPlaylistOrder } from '../utils/db';
import { fileKey, splitNewFiles, sortByOrder, cleanTrackName } from '../utils/tracks';
import { buildTrackInfo, readTags } from '../utils/metadata';

/** Adds the object URLs a stored record needs to be played and shown. */
const hydrate = (record) => ({
  ...record,
  name: record.name || cleanTrackName(record.file.name),
  key: record.key || fileKey(record.file),
  url: URL.createObjectURL(record.file),
  coverArt: record.cover ? URL.createObjectURL(record.cover) : null,
});

const release = (track) => {
  if (track.url) URL.revokeObjectURL(track.url);
  if (track.coverArt) URL.revokeObjectURL(track.coverArt);
};

const persistOrder = (tracks) =>
  savePlaylistOrder(tracks.map(t => t.id)).catch(error => console.error('Error saving playlist order:', error));

/** The playlist and everything stored in IndexedDB. */
export function useTrackLibrary() {
  const [tracks, setTracks] = useState([]);
  const tracksRef = useRef(tracks);
  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getAllTracks(), getPlaylistOrder()])
      .then(([saved, order]) => {
        if (cancelled) return;
        const loaded = sortByOrder(saved, order).map(hydrate);
        tracksRef.current = loaded;
        setTracks(loaded);
      })
      .catch(error => console.error('Error loading tracks from DB:', error));
    return () => {
      cancelled = true;
    };
  }, []);

  /** Saves the audio files among `files`. Returns what happened so the UI can tell the user. */
  const addFiles = useCallback(async (files) => {
    const { accepted, rejected, duplicates } = splitNewFiles(files, tracksRef.current);
    const added = [];
    const failed = [];

    for (const file of accepted) {
      try {
        const tags = await readTags(file);
        const record = { file, key: fileKey(file), cover: tags.cover || null, ...buildTrackInfo(file.name, tags) };
        const id = await saveTrack(record);
        added.push(hydrate({ ...record, id }));
      } catch (error) {
        console.error(`Error saving "${file.name}":`, error);
        failed.push(file);
      }
    }

    if (added.length) {
      const next = [...tracksRef.current, ...added];
      tracksRef.current = next;
      setTracks(next);
      await persistOrder(next);
    }

    return { added, rejected, duplicates, failed };
  }, []);

  const removeTrack = useCallback(async (id) => {
    await deleteTrack(id);
    const removed = tracksRef.current.find(t => t.id === id);
    if (removed) release(removed);
    const next = tracksRef.current.filter(t => t.id !== id);
    tracksRef.current = next;
    setTracks(next);
  }, []);

  const clearTracks = useCallback(async () => {
    await clearAllTracks();
    tracksRef.current.forEach(release);
    tracksRef.current = [];
    setTracks([]);
  }, []);

  const reorderTracks = useCallback((next) => {
    tracksRef.current = next;
    setTracks(next);
    persistOrder(next);
  }, []);

  return { tracks, addFiles, removeTrack, clearTracks, reorderTracks };
}
