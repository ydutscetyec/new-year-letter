import { useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Art } from '../../illustrations/objects';
import { toastStore } from '../../lib/toasts';

/** Notices never catch taps, so nothing underneath them is blocked. */
export default function Toaster() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.get);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(4.5rem+env(safe-area-inset-top))] z-[60] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ y: -40, opacity: 0, scale: 0.9 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="flex max-w-sm items-center gap-3 rounded-2xl bg-paper px-4 py-2 text-left text-ink shadow-lg"
          >
            {toast.Art && <Art of={toast.Art} size={44} />}
            <span><span className="block font-extrabold leading-tight">{toast.title}</span><span className="block text-sm">{toast.text}</span></span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
