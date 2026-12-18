import { motion, useMotionValue } from 'framer-motion';

/**
 * A widget the user can drag around on desktop; its position is remembered between visits.
 * On mobile it is just a full-width block in the column.
 */
export default function DraggableWidget({ id, isDesktop, constraintsRef, position, onMove, zIndex, children }) {
    const x = useMotionValue(position.x);
    const y = useMotionValue(position.y);

    if (!isDesktop) {
        return <div className="w-full flex justify-center">{children}</div>;
    }

    return (
        <motion.div
            drag
            dragConstraints={constraintsRef}
            dragMomentum={false}
            whileDrag={{ scale: 1.02, cursor: 'grabbing' }}
            onDragEnd={() => onMove(id, { x: Math.round(x.get()), y: Math.round(y.get()) })}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
            className="absolute cursor-grab"
            style={{ x, y, zIndex }}
        >
            {children}
        </motion.div>
    );
}
