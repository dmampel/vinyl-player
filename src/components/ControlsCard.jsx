import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Shuffle, Repeat, Repeat1 } from 'lucide-react';

const REPEAT_LABELS = { all: 'Repetir todo', one: 'Repetir una', off: 'Sin repetir' };

export default function ControlsCard({ player, hasTracks, formatTime }) {
    const { currentTime, duration, progress, volume, isPlaying, shuffle, repeat } = player;

    return (
        <div className="bg-white/10 backdrop-blur-xs border border-white rounded-[1.5rem] shadow-[0_8px_32px_0_rgba(0,0,0,10)] p-6 px-8 w-full sm:w-[320px] md:w-[380px] bg-gradient-to-br from-white/20 to-transparent">
            {/* Progress */}
            <div className="mb-6 flex items-center gap-4">
                <span className="text-[11px] font-bold text-gray-400 w-10 text-left pointer-events-none">{formatTime(currentTime)}</span>
                <div className="relative flex-1 h-1 bg-gray-100 rounded-full cursor-pointer pointer-events-auto" onPointerDownCapture={(e) => e.stopPropagation()}>
                    <div className="absolute top-0 left-0 h-full bg-[#111] rounded-full pointer-events-none" style={{ width: `${progress}%` }} />
                    <div className="absolute top-1/2 -mt-1 w-2 h-2 bg-[#111] rounded-full shadow pointer-events-none" style={{ left: `calc(${progress}% - 4px)` }} />
                    <input
                        type="range" min="0" max="100" step="0.1" value={progress}
                        onChange={(e) => player.seekTo((parseFloat(e.target.value) / 100) * duration)}
                        aria-label="Posición de la canción"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                </div>
                <span className="text-[11px] font-bold text-gray-400 w-10 text-right pointer-events-none">{formatTime(duration)}</span>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-between mb-6 px-2 pointer-events-auto" onPointerDownCapture={(e) => e.stopPropagation()}>
                <button
                    onClick={player.toggleShuffle}
                    title={shuffle ? 'Aleatorio: activado' : 'Aleatorio: desactivado'}
                    aria-pressed={shuffle}
                    className={`relative cursor-pointer hover:scale-150 transition-all duration-300 ${shuffle ? 'text-[#111]' : 'text-gray-400 hover:text-gray-800'}`}
                >
                    <Shuffle className="w-4 h-4" />
                    {shuffle && <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#111]" />}
                </button>
                <div className="flex items-center gap-6">
                    <button onClick={player.prev} title="Anterior (Shift + ←)" className="text-gray-600 hover:text-black cursor-pointer hover:scale-150 transition-all duration-300 disabled:opacity-30" disabled={!hasTracks}><SkipBack className="w-5 h-5 fill-current" /></button>
                    <button onClick={player.togglePlay} title="Reproducir / pausar (Espacio)" className="w-14 h-14 bg-[#111] text-white rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-all duration-300 shadow-[0_10px_20px_rgba(0,0,0,0.2)] disabled:opacity-50" disabled={!hasTracks}>
                        {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
                    </button>
                    <button onClick={player.next} title="Siguiente (Shift + →)" className="text-gray-600 hover:text-black cursor-pointer hover:scale-150 transition-all duration-300 disabled:opacity-30" disabled={!hasTracks}><SkipForward className="w-5 h-5 fill-current" /></button>
                </div>
                <button
                    onClick={player.cycleRepeat}
                    title={REPEAT_LABELS[repeat]}
                    className={`relative cursor-pointer hover:scale-150 transition-all duration-300 ${repeat === 'off' ? 'text-gray-400 hover:text-gray-800' : 'text-[#111]'}`}
                >
                    {repeat === 'one' ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
                    {repeat !== 'off' && <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#111]" />}
                </button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-4 w-[60%] mx-auto justify-center pointer-events-auto" onPointerDownCapture={(e) => e.stopPropagation()}>
                {volume === 0
                    ? <VolumeX className="w-4 h-4 text-gray-400 shrink-0 pointer-events-none" />
                    : <Volume2 className="w-4 h-4 text-gray-400 shrink-0 pointer-events-none" />}
                <div className="relative flex-1 h-1 bg-gray-100 rounded-full cursor-pointer">
                    <div className="absolute top-0 left-0 h-full bg-[#111] rounded-full pointer-events-none" style={{ width: `${volume * 100}%` }} />
                    <div className="absolute top-1/2 -mt-1 w-2 h-2 bg-[#111] rounded-full shadow pointer-events-none" style={{ left: `calc(${volume * 100}% - 4px)` }} />
                    <input
                        type="range" min="0" max="1" step="0.01" value={volume}
                        onChange={(e) => player.setVolume(parseFloat(e.target.value))}
                        aria-label="Volumen"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                </div>
            </div>
        </div>
    )
}
