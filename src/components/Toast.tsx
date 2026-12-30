import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import type { ToastMessage } from '../lib/types';

export function ToastContainer({ toasts }: { toasts: ToastMessage[] }) {
  return (
    <div
      className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium shadow-xl backdrop-blur-md ${
              toast.tone === 'success'
                ? 'bg-[#111827]/95 border-[#FACC15]/50 text-white'
                : toast.tone === 'error'
                ? 'bg-[#2A1018]/95 border-rose-500/50 text-rose-100'
                : 'bg-[#111827]/95 border-purple-400/40 text-slate-100'
            }`}
          >
            {toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#FACC15] shrink-0" />
            ) : toast.tone === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-[#F472B6] shrink-0" />
            )}
            <span className="leading-snug">{toast.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
