import { useCallback, useEffect, useRef, useState } from 'react';

const DURATION_MS = 3500;

export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts(list => list.filter(t => t.id !== id));
  }, []);

  /** notify({ type: 'success' | 'info' | 'warning' | 'error', text }) */
  const notify = useCallback((message) => {
    const id = ++nextId.current;
    setToasts(list => [...list, { ...message, id }]);
    timers.current.set(id, setTimeout(() => dismiss(id), DURATION_MS));
  }, [dismiss]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  return { toasts, notify, dismiss };
}
