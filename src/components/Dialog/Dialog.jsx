import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

const FOCUSABLE = 'button:not(:disabled), a[href], input, textarea, select, [tabindex="0"]';

/** A paper note that opens over the scene. Escape, the backdrop and the X all close it. */
export default function Dialog({ open, onClose, title, art, children, wide = false }) {
  return createPortal(
    <AnimatePresence>
      {open && <DialogPanel key="dialog" onClose={onClose} title={title} art={art} wide={wide}>{children}</DialogPanel>}
    </AnimatePresence>,
    document.body,
  );
}

function DialogPanel({ onClose, title, art, children, wide }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const previous = document.activeElement;
    const root = document.documentElement;
    root.dataset.dialog = 'open';
    document.body.style.overflow = 'hidden';
    panel.current?.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') close.current();
      if (event.key !== 'Tab') return;
      const items = [...panel.current.querySelectorAll(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      delete root.dataset.dialog;
      document.body.style.overflow = '';
      previous?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-night/75 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onPointerDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`paper relative my-auto w-full p-6 pt-7 outline-none ${wide ? 'max-w-2xl' : 'max-w-md'}`}
        initial={{ y: 26, scale: 0.94 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 16, scale: 0.97, transition: { duration: 0.14 } }}
        transition={{ type: 'spring', stiffness: 340, damping: 26 }}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-2.5 top-2.5 grid size-11 place-items-center rounded-xl text-ink hover:bg-paper-edge/50">
          <X size={22} aria-hidden="true" />
        </button>
        {art && <div className="mb-3 flex justify-center">{art}</div>}
        <h2 className={`px-8 text-2xl font-bold ${art ? 'text-center' : ''}`}>{title}</h2>
        <div className="mt-3">{children}</div>
      </motion.div>
    </motion.div>
  );
}
