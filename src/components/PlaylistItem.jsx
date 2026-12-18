import { useEffect, useRef } from 'react';
import { X, GripVertical } from 'lucide-react';
import { Reorder, useDragControls } from 'framer-motion';

export default function PlaylistItem({ track, isActive, isPlaying, onSelect, onRemove }) {
    const dragControls = useDragControls();
    const itemRef = useRef(null);

    useEffect(() => {
        if (isActive && itemRef.current) {
            itemRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }, [isActive]);

    return (
        <Reorder.Item
            ref={itemRef}
            value={track}
            dragListener={false}
            dragControls={dragControls}
            className={`group flex items-center justify-between p-3.5 px-4 rounded-xl cursor-pointer transition-all duration-300 ${isActive ? 'bg-[#111] text-white shadow-md hover:scale-95' : 'hover:scale-90'}`}
        >
            <div className="flex items-center gap-3 overflow-hidden w-full" onClick={() => onSelect(track.id)}>
                <div
                    onPointerDown={(e) => {
                        e.preventDefault();
                        dragControls.start(e);
                    }}
                    className="cursor-grab active:cursor-grabbing p-1 -ml-1 text-gray-400 hover:text-gray-200 transition-colors shrink-0"
                >
                    <GripVertical className="w-4 h-4" />
                </div>

                <div className="flex items-center gap-3 overflow-hidden pointer-events-none">
                    {track.coverArt ? (
                        <img src={track.coverArt} alt="" className="w-8 h-8 rounded-md object-cover shrink-0" />
                    ) : isActive && isPlaying ? (
                        <div className="flex items-end gap-[2px] h-3 w-3 shrink-0 justify-center mb-0.5">
                            <div className="w-0.5 bg-white animate-pulse h-full" />
                            <div className="w-0.5 bg-white animate-pulse delay-75 h-[60%]" />
                            <div className="w-0.5 bg-white animate-pulse delay-150 h-[80%]" />
                        </div>
                    ) : (
                        <div className="w-3 shrink-0 flex justify-center">
                            <div className={`w-1 h-1 rounded-full ${isActive ? 'bg-white' : 'bg-gray-400'}`} />
                        </div>
                    )}
                    <div className="flex flex-col overflow-hidden">
                        <span className={`text-[14px] font-semibold truncate ${isActive ? 'text-white' : 'text-gray-800'}`}>
                            {track.name}
                        </span>
                        {track.artist && (
                            <span className={`text-[12px] truncate ${isActive ? 'text-white/60' : 'text-gray-500'}`}>
                                {track.artist}
                            </span>
                        )}
                    </div>
                </div>
            </div>
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove(track.id);
                }}
                title="Quitar de la playlist"
                className={`opacity-0 group-hover:opacity-100 p-1 transition-opacity shrink-0 ${isActive ? 'text-gray-400 hover:text-white' : 'text-gray-400 hover:text-red-500'}`}
            >
                <X className="w-4 h-4 cursor-pointer hover:rotate-90 transition-all duration-300" />
            </button>
        </Reorder.Item>
    );
}
