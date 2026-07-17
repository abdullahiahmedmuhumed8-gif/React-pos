import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";

export default function CancelOrderModal({ order, onConfirm, onClose }) {
  const [reason, setReason] = useState("");
  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-4 py-6" onClick={onClose}>
      <div
        className="w-full max-w-sm rounded-xl border border-surface-line bg-ink-soft animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-surface-line">
          <h2 className="font-display text-lg font-semibold text-cream">Cancel {order.id}?</h2>
          <button onClick={onClose} className="text-cream-faint hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="flex gap-3">
            <div className="shrink-0 w-9 h-9 rounded-full bg-chili/15 border border-chili/40 flex items-center justify-center">
              <AlertTriangle size={16} className="text-chili-soft" />
            </div>
            <p className="text-sm text-cream-faint leading-relaxed">
              This order will be marked cancelled and removed from active/kitchen views. This can't be undone.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wide text-cream-faint">Reason (optional)</label>
            <input
              autoFocus
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Customer changed their mind"
              className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-chili/50"
            />
          </div>
        </div>
        <div className="px-6 py-5 border-t border-surface-line flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-surface-line text-sm text-cream-faint hover:text-cream hover:bg-surface transition-colors"
          >
            Keep order
          </button>
          <button
            onClick={() => onConfirm(order.id, reason)}
            className="flex-1 py-2.5 rounded-lg bg-chili text-cream font-medium text-sm hover:bg-chili-soft transition-colors"
          >
            Cancel order
          </button>
        </div>
      </div>
    </div>
  );
}
