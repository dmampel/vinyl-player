import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle, XCircle } from 'lucide-react';

const ICONS = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    info: <Info className="w-4 h-4 text-sky-300 shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />,
    error: <XCircle className="w-4 h-4 text-red-400 shrink-0" />,
};

export default function Toasts({ toasts, dismiss }) {
    return (
        <div
            className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[90] flex flex-col items-center gap-2 pointer-events-none w-[calc(100%-2rem)] max-w-sm"
            role="status"
            aria-live="polite"
        >
            <AnimatePresence initial={false}>
                {toasts.map(toast => (
                    <motion.button
                        key={toast.id}
                        layout
                        initial={{ opacity: 0, y: 16, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        onClick={() => dismiss(toast.id)}
                        className="pointer-events-auto flex items-center gap-2.5 bg-[#111]/85 backdrop-blur-md text-white text-[13px] font-medium px-4 py-2.5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.25)] max-w-full text-left cursor-pointer"
                    >
                        {ICONS[toast.type] ?? ICONS.info}
                        <span className="truncate">{toast.text}</span>
                    </motion.button>
                ))}
            </AnimatePresence>
        </div>
    );
}
