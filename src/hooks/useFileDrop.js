import { useEffect, useRef, useState } from 'react';

const hasFiles = (e) => Array.from(e.dataTransfer?.types ?? []).includes('Files');

/**
 * Lets the user drop files anywhere on the page. Without this the browser
 * opens the dropped file in the tab and the app is gone.
 * Returns whether files are being dragged over the page, to show an overlay.
 */
export function useFileDrop(onFiles) {
  const [isDragging, setIsDragging] = useState(false);
  const onFilesRef = useRef(onFiles);
  useEffect(() => {
    onFilesRef.current = onFiles;
  });

  useEffect(() => {
    // dragenter/dragleave fire for every child element: count them to know when we really left.
    let depth = 0;

    const onDragEnter = (e) => {
      if (!hasFiles(e)) return;
      depth += 1;
      setIsDragging(true);
    };
    const onDragLeave = (e) => {
      if (!hasFiles(e)) return;
      depth = Math.max(depth - 1, 0);
      if (depth === 0) setIsDragging(false);
    };
    const onDragOver = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    };
    const onDrop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setIsDragging(false);
      onFilesRef.current(Array.from(e.dataTransfer.files));
    };

    window.addEventListener('dragenter', onDragEnter);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragenter', onDragEnter);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('drop', onDrop);
    };
  }, []);

  return isDragging;
}
