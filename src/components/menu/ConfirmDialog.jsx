import { AlertTriangle } from "lucide-react";
import ModalShell from "./ModalShell";

export default function ConfirmDialog({ title, message, confirmLabel = "Delete", onConfirm, onCancel }) {
  return (
    <ModalShell title={title} onClose={onCancel}>
      <div className="flex gap-3 mb-6">
        <div className="shrink-0 w-9 h-9 rounded-full bg-chili/15 border border-chili/40 flex items-center justify-center">
          <AlertTriangle size={16} className="text-chili-soft" />
        </div>
        <p className="text-sm text-cream-faint leading-relaxed">{message}</p>
      </div>
      <div className="flex gap-3">
        <button
          onClick={onCancel}
          className="flex-1 py-2.5 rounded-lg border border-surface-line text-sm text-cream-faint hover:text-cream hover:bg-surface transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="flex-1 py-2.5 rounded-lg bg-chili text-cream font-medium text-sm hover:bg-chili-soft transition-colors"
        >
          {confirmLabel}
        </button>
      </div>
    </ModalShell>
  );
}
