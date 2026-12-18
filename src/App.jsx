import { useCallback, useEffect, useRef, useState } from 'react';
import { Music, Disc, ListMusic, Sliders } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import VinylCard from './components/VinylCard';
import TrackInfoCard from './components/TrackInfoCard';
import ControlsCard from './components/ControlsCard';
import PlaylistCard from './components/PlaylistCard';
import WidgetButton from './components/WidgetButton';
import UploadWidget from './components/UploadWidget';
import DraggableWidget from './components/DraggableWidget';
import DropOverlay from './components/DropOverlay';
import Toasts from './components/Toasts';
import { useTrackLibrary } from './hooks/useTrackLibrary';
import { usePlayer } from './hooks/usePlayer';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useFileDrop } from './hooks/useFileDrop';
import { useToasts } from './hooks/useToasts';
import { describeUploadResult } from './utils/uploadMessages';
import { layoutStorage } from './utils/layoutStorage';

const DESKTOP_MIN_WIDTH = 1024;

const DEFAULT_LAYOUT = {
  widgets: { vinyl: false, trackInfo: false, controls: false, playlist: false },
};

const DEFAULT_POSITIONS = {
  vinyl: { x: 100, y: 20 },
  trackInfo: { x: 550, y: 100 },
  controls: { x: 500, y: 200 },
  playlist: { x: 900, y: 20 },
};

const formatTime = (time) => {
  if (!Number.isFinite(time)) return '0:00';
  const mins = Math.floor(time / 60);
  const secs = Math.floor(time % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= DESKTOP_MIN_WIDTH);
  useEffect(() => {
    const handleResize = () => setIsDesktop(window.innerWidth >= DESKTOP_MIN_WIDTH);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return isDesktop;
}

export default function App() {
  const isDesktop = useIsDesktop();
  const constraintsRef = useRef(null);
  const [uploadExpanded, setUploadExpanded] = useState(true);

  const [layout] = useState(() => layoutStorage.load(DEFAULT_LAYOUT));
  const [widgets, setWidgets] = useState(layout.widgets);
  const positionOf = (id) => layout.positions[id] ?? DEFAULT_POSITIONS[id];

  const toggleWidget = (key) => setWidgets(prev => {
    const next = { ...prev, [key]: !prev[key] };
    layoutStorage.saveWidgets(next);
    return next;
  });

  const { toasts, notify, dismiss } = useToasts();
  const library = useTrackLibrary();

  const handlePlayError = useCallback((error, track) => {
    console.error('Playback failed:', error);
    notify({
      type: 'error',
      text: error.name === 'NotSupportedError'
        ? `No se puede reproducir “${track.name}”: formato no soportado`
        : 'No se pudo reproducir. Tocá play de nuevo.',
    });
  }, [notify]);

  const player = usePlayer(library.tracks, { onError: handlePlayError });
  useKeyboardShortcuts(player);

  const addFiles = useCallback(async (files) => {
    const result = await library.addFiles(files);
    describeUploadResult(result).forEach(notify);
  }, [library, notify]);

  const isDraggingFiles = useFileDrop(addFiles);

  const removeTrack = async (id) => {
    try {
      await library.removeTrack(id);
    } catch (error) {
      console.error('Error deleting track:', error);
      notify({ type: 'error', text: 'No se pudo quitar la canción' });
    }
  };

  const clearTracks = async () => {
    try {
      await library.clearTracks();
    } catch (error) {
      console.error('Error clearing playlist:', error);
      notify({ type: 'error', text: 'No se pudo limpiar la playlist' });
    }
  };

  const widgetProps = (id, zIndex) => ({
    id,
    isDesktop,
    constraintsRef,
    zIndex,
    position: positionOf(id),
    onMove: layoutStorage.savePosition,
  });

  const show = (id) => !isDesktop || widgets[id];

  return (
    <div
      className={`w-full font-sans text-gray-800 relative ${isDesktop ? 'h-screen overflow-hidden' : 'min-h-screen overflow-y-auto pb-12'}`}
      style={{
        backgroundImage: `url(${isDesktop ? '/bg2.png' : '/bg-movile.png'})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Absolute Header */}
      <div className={`text-center z-0 ${isDesktop ? 'absolute top-8 left-0 right-0 pointer-events-none' : 'mt-8 mb-6'}`}>
        <h1 className="text-[28px] md:text-[32px] lg:text-[95px] font-bold text-[#111] mb-1 tracking-tight">Really Cool Vinyl</h1>
        <p className="text-[#888] font-light text-[13px] md:text-[15px] lg:text-[50px]">{isDesktop ? 'Widget Canvas' : 'Music Player'}</p>
      </div>

      <main ref={constraintsRef} className={`${isDesktop ? 'absolute inset-0 z-10 p-6 pt-32 h-full w-full' : 'flex flex-col items-center gap-6 px-4 w-full max-w-[400px] mx-auto z-10 relative'}`}>
        <AnimatePresence>
          {show('vinyl') && (
            <DraggableWidget key="vinyl" {...widgetProps('vinyl', 10)}>
              <VinylCard isPlaying={player.isPlaying} currentTrack={player.currentTrack} />
            </DraggableWidget>
          )}

          {show('trackInfo') && (
            <DraggableWidget key="trackInfo" {...widgetProps('trackInfo', 11)}>
              <TrackInfoCard currentTrack={player.currentTrack} currentTime={player.currentTime} duration={player.duration} formatTime={formatTime} />
            </DraggableWidget>
          )}

          {show('controls') && (
            <DraggableWidget key="controls" {...widgetProps('controls', 12)}>
              <ControlsCard player={player} hasTracks={library.tracks.length > 0} formatTime={formatTime} />
            </DraggableWidget>
          )}

          {show('playlist') && (
            <DraggableWidget key="playlist" {...widgetProps('playlist', 14)}>
              <PlaylistCard
                tracks={library.tracks}
                currentId={player.currentTrack?.id}
                isPlaying={player.isPlaying}
                onSelect={player.select}
                onRemove={removeTrack}
                onReorder={library.reorderTracks}
                onClear={clearTracks}
              />
            </DraggableWidget>
          )}
        </AnimatePresence>

        <div className={isDesktop ? 'absolute top-6 left-6' : 'w-full flex justify-center'} style={isDesktop ? { zIndex: 40 } : undefined}>
          <UploadWidget isDesktop={isDesktop} uploadExpanded={uploadExpanded} setUploadExpanded={setUploadExpanded} onFiles={addFiles} />
        </div>
      </main>

      {/* Toolbar */}
      {isDesktop && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.2)] rounded-2xl flex items-center gap-2 p-2 z-50 bg-gradient-to-t from-white/10 to-transparent">
          <WidgetButton toggleWidget={toggleWidget} widgets={widgets} widgetType="vinyl" title="Vinyl Disc" icon={<Disc className="w-6 h-6" />} />
          <WidgetButton toggleWidget={toggleWidget} widgets={widgets} widgetType="trackInfo" title="Track Info" icon={<Music className="w-6 h-6" />} />
          <WidgetButton toggleWidget={toggleWidget} widgets={widgets} widgetType="controls" title="Controls" icon={<Sliders className="w-6 h-6" />} />
          <WidgetButton toggleWidget={toggleWidget} widgets={widgets} widgetType="playlist" title="Playlist" icon={<ListMusic className="w-6 h-6" />} />
        </div>
      )}

      <DropOverlay visible={isDraggingFiles} />
      <Toasts toasts={toasts} dismiss={dismiss} />

      <audio {...player.audioProps} />
    </div>
  );
}
