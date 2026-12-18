import { useCallback, useEffect, useRef, useState } from 'react';
import { getNextIndex, getPrevIndex, resolveCurrentIndex } from '../utils/tracks';

const REPEAT_MODES = ['all', 'one', 'off'];
const SETTINGS_KEY = 'vinyl-player:settings';

const loadSettings = () => {
  try {
    return { volume: 0.7, shuffle: false, repeat: 'all', ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) };
  } catch {
    return { volume: 0.7, shuffle: false, repeat: 'all' };
  }
};

/**
 * Playback state for a list of tracks. Tracks are followed by id, not by index,
 * so reordering or removing tracks never changes what is playing.
 */
export function usePlayer(tracks, { onError } = {}) {
  const audioRef = useRef(null);
  const [selected, setSelected] = useState({ id: null, index: 0 });
  const [wantsToPlay, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [settings, setSettings] = useState(loadSettings);
  const { volume, shuffle, repeat } = settings;

  // Derived, not synced with effects: survives reorders and removals without extra renders.
  const currentIndex = resolveCurrentIndex(tracks, selected);
  const currentTrack = currentIndex >= 0 ? tracks[currentIndex] : null;
  const currentId = currentTrack?.id ?? null;
  const isPlaying = wantsToPlay && currentTrack !== null;

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Not critical.
    }
  }, [settings]);

  // Load the source when the track changes.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!currentTrack) {
      audio.removeAttribute('src');
      audio.load(); // fires "emptied", which resets time and duration
      return;
    }
    if (audio.src !== currentTrack.url) {
      audio.src = currentTrack.url;
      audio.load();
    }
  }, [currentTrack]);

  // Play / pause follows isPlaying.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.play().catch(error => {
        if (error.name === 'AbortError') return; // src changed mid-play: the next effect run handles it
        setIsPlaying(false);
        onError?.(error, currentTrack);
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack, onError]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const play = useCallback(() => tracks.length && setIsPlaying(true), [tracks.length]);
  const pause = useCallback(() => setIsPlaying(false), []);
  const togglePlay = useCallback(() => (isPlaying ? pause() : play()), [isPlaying, play, pause]);

  const goTo = useCallback((index) => {
    if (index < 0) {
      setIsPlaying(false);
      return;
    }
    const target = tracks[index];
    if (!target) return;
    if (target.id === currentId && audioRef.current) {
      // Same track again (repeat one / single song): the id doesn't change, so restart it by hand.
      audioRef.current.currentTime = 0;
      if (isPlaying) audioRef.current.play().catch(() => {});
      return;
    }
    setSelected({ id: target.id, index });
  }, [tracks, currentId, isPlaying]);

  const next = useCallback((auto = false) => {
    goTo(getNextIndex({ current: currentIndex, length: tracks.length, shuffle, repeat, auto }));
  }, [goTo, currentIndex, tracks.length, shuffle, repeat]);

  const prev = useCallback(() => {
    // Like every player: "previous" restarts the song if it has been playing for a while.
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    goTo(getPrevIndex({ current: currentIndex, length: tracks.length }));
  }, [goTo, currentIndex, tracks.length]);

  const select = useCallback((id) => {
    setSelected({ id, index: Math.max(tracks.findIndex(t => t.id === id), 0) });
    setIsPlaying(true);
  }, [tracks]);

  const seekTo = useCallback((seconds) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    audio.currentTime = Math.min(Math.max(seconds, 0), audio.duration);
    setCurrentTime(audio.currentTime);
  }, []);

  const seekBy = useCallback((delta) => seekTo((audioRef.current?.currentTime || 0) + delta), [seekTo]);
  const setVolume = useCallback((value) => setSettings(s => ({ ...s, volume: Math.min(Math.max(value, 0), 1) })), []);
  const toggleShuffle = useCallback(() => setSettings(s => ({ ...s, shuffle: !s.shuffle })), []);
  const cycleRepeat = useCallback(() => setSettings(s => ({
    ...s,
    repeat: REPEAT_MODES[(REPEAT_MODES.indexOf(s.repeat) + 1) % REPEAT_MODES.length],
  })), []);

  // Media Session: media keys, the Windows volume flyout and the phone lock screen.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const ms = navigator.mediaSession;
    ms.metadata = currentTrack
      ? new window.MediaMetadata({
          title: currentTrack.name,
          artist: currentTrack.artist || '',
          album: currentTrack.album || '',
          artwork: currentTrack.coverArt ? [{ src: currentTrack.coverArt, sizes: '512x512' }] : [],
        })
      : null;
  }, [currentTrack]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
  }, [isPlaying]);

  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    const handlers = {
      play,
      pause,
      previoustrack: prev,
      nexttrack: () => next(false),
      seekbackward: (d) => seekBy(-(d.seekOffset || 10)),
      seekforward: (d) => seekBy(d.seekOffset || 10),
      seekto: (d) => seekTo(d.seekTime),
    };
    for (const [action, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Action not supported by this browser.
      }
    }
  }, [play, pause, prev, next, seekBy, seekTo]);

  const audioProps = {
    ref: audioRef,
    onTimeUpdate: (e) => setCurrentTime(e.currentTarget.currentTime),
    onLoadedMetadata: (e) => {
      setDuration(e.currentTarget.duration);
      setCurrentTime(0);
    },
    onEnded: () => next(true),
    onEmptied: () => {
      setCurrentTime(0);
      setDuration(0);
    },
  };

  return {
    audioProps,
    currentTrack,
    currentIndex,
    isPlaying,
    currentTime,
    duration,
    progress: duration ? (currentTime / duration) * 100 : 0,
    volume,
    shuffle,
    repeat,
    play,
    pause,
    togglePlay,
    next: () => next(false),
    prev,
    select,
    seekTo,
    seekBy,
    setVolume,
    toggleShuffle,
    cycleRepeat,
  };
}
