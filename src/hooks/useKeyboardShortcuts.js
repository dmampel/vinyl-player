import { useEffect, useRef } from 'react';

const isTypingTarget = (el) =>
  el?.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el?.tagName);

/**
 * Space: play/pause · ←/→: -5s/+5s · Shift+←/→: previous/next · ↑/↓: volume
 */
export function useKeyboardShortcuts(player) {
  const playerRef = useRef(player);
  useEffect(() => {
    playerRef.current = player;
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;
      const p = playerRef.current;

      switch (e.key) {
        case ' ':
          // A focused button would also "click" on Space and toggle twice.
          if (e.target?.tagName === 'BUTTON') return;
          e.preventDefault();
          p.togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (e.shiftKey) p.next();
          else p.seekBy(5);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (e.shiftKey) p.prev();
          else p.seekBy(-5);
          break;
        case 'ArrowUp':
          e.preventDefault();
          p.setVolume(p.volume + 0.05);
          break;
        case 'ArrowDown':
          e.preventDefault();
          p.setVolume(p.volume - 0.05);
          break;
        default:
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
