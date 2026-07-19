import { X } from "lucide-react";

export default function ModalShell({ title, subtitle, onClose, children, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-4 py-6"
      onClick={onClose}
    >
      <div
        className={`w-full ${wide ? "max-w-lg" : "max-w-sm"} max-h-full overflow-y-auto rounded-xl border border-surface-line bg-ink-soft animate-fade-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-surface-line">
          <div>
            <h2 className="font-display text-lg font-semibold text-cream">{title}</h2>
            {subtitle && <p className="text-xs text-cream-faint mt-1">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-cream hover:bg-surface transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}
