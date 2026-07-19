import { Printer, X, ArrowRight, Ban } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { formatDateTime, formatMoney } from "../../utils/format";
import { useSettings } from "../../context/SettingsContext";

const NEXT_LABEL = {
  new: "Start preparing",
  preparing: "Mark ready",
  ready: "Mark completed",
};

export default function OrderDetailsModal({ order, onClose, onAdvance, onCancel, onPrint }) {
  const { settings } = useSettings();
  if (!order) return null;

  const canAdvance = ["new", "preparing", "ready"].includes(order.status);
  const canCancel = ["new", "preparing", "ready"].includes(order.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-4 py-6" onClick={onClose}>
      <div
        className="w-full max-w-md max-h-full overflow-y-auto rounded-xl border border-surface-line bg-ink-soft animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-surface-line">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-semibold text-cream">{order.id}</h2>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-cream-faint mt-1">{formatDateTime(order.createdAt)}</p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-9 h-9 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center text-cream-faint hover:text-cream hover:bg-surface transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-cream-faint">Customer</p>
              <p className="text-cream">{order.customerName}</p>
            </div>
            <div>
              <p className="text-xs text-cream-faint">Channel</p>
              <p className="text-cream">{order.channel}</p>
            </div>
            <div>
              <p className="text-xs text-cream-faint">Served by</p>
              <p className="text-cream">{order.cashierName}</p>
            </div>
            <div>
              <p className="text-xs text-cream-faint">Payment</p>
              <p className="text-cream capitalize">{order.paymentMethod}</p>
            </div>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-cream-faint mb-2">Items</p>
            <div className="space-y-2">
              {order.items.map((line) => (
                <div key={line.itemId} className="flex items-center justify-between text-sm">
                  <span className="text-cream">
                    {line.qty} × {line.name}
                  </span>
                  <span className="font-mono text-cream-faint">
                    {formatMoney(line.price * line.qty, settings.currency)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-surface-line pt-4 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-cream-faint">Subtotal</span>
              <span className="font-mono text-cream">{formatMoney(order.subtotal, settings.currency)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between">
                <span className="text-cream-faint">Discount</span>
                <span className="font-mono text-cream">-{formatMoney(order.discount, settings.currency)}</span>
              </div>
            )}
            {order.tax > 0 && (
              <div className="flex justify-between">
                <span className="text-cream-faint">{settings.taxName}</span>
                <span className="font-mono text-cream">{formatMoney(order.tax, settings.currency)}</span>
              </div>
            )}
            <div className="flex justify-between font-display font-semibold text-base pt-1">
              <span className="text-cream">Total</span>
              <span className="text-turmeric-soft font-mono">{formatMoney(order.total, settings.currency)}</span>
            </div>
          </div>

          {order.status === "cancelled" && order.cancelReason && (
            <div className="rounded-lg border border-chili/40 bg-chili/10 px-4 py-3 text-xs text-chili-soft">
              Cancelled: {order.cancelReason}
            </div>
          )}
        </div>

        <div className="px-6 py-5 border-t border-surface-line flex flex-wrap gap-3">
          <button
            onClick={() => onPrint(order)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg border border-surface-line text-sm text-cream-faint hover:text-cream hover:bg-surface transition-colors"
          >
            <Printer size={15} />
            {order.status === "completed" ? "Reprint receipt" : "Print receipt"}
          </button>
          {canAdvance && (
            <button
              onClick={() => onAdvance(order.id)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-turmeric text-ink font-medium text-sm hover:bg-turmeric-soft transition-colors"
            >
              {NEXT_LABEL[order.status]}
              <ArrowRight size={15} />
            </button>
          )}
          {canCancel && (
            <button
              onClick={() => onCancel(order)}
              className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-chili/40 text-sm text-chili-soft hover:bg-chili/10 transition-colors"
            >
              <Ban size={15} />
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
