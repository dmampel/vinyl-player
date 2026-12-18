import { motion, AnimatePresence } from 'framer-motion';
import { Upload } from 'lucide-react';

export default function DropOverlay({ visible }) {
    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="fixed inset-0 z-[95] bg-black/30 backdrop-blur-sm flex items-center justify-center pointer-events-none p-6"
                >
                    <motion.div
                        initial={{ scale: 0.92 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0.92 }}
                        className="flex flex-col items-center justify-center gap-4 border-2 border-dashed border-white/70 rounded-[2rem] w-full max-w-xl aspect-[16/9] text-white"
                    >
                        <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                            <Upload className="w-7 h-7" />
                        </div>
                        <p className="text-xl font-semibold">Soltá acá tus canciones</p>
                        <p className="text-sm text-white/70">MP3, MP4, M4A, FLAC, WAV…</p>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
