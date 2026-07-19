import { useState } from "react";
import { X, Wallet, Phone, Mail, MapPin } from "lucide-react";
import { useOrders } from "../../context/OrdersContext";
import { useSettings } from "../../context/SettingsContext";
import { formatDateTime, formatMoney } from "../../utils/format";

export default function CustomerDetailModal({ customer, onClose, onAdjustBalance }) {
  const { orders } = useOrders();
  const { settings } = useSettings();
  const [amount, setAmount] = useState("");

  if (!customer) return null;
  const history = orders.filter((o) => o.customerId === customer.id);
  const totalSpent = history
    .filter((o) => o.status === "completed")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 px-4 py-6" onClick={onClose}>
      <div
        className="w-full max-w-lg max-h-full overflow-y-auto rounded-xl border border-surface-line bg-ink-soft animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-surface-line">
          <div>
            <h2 className="font-display text-lg font-semibold text-cream">{customer.name}</h2>
            <p className="text-xs text-cream-faint mt-1">Customer since {formatDateTime(customer.createdAt)}</p>
          </div>
          <button onClick={onClose} className="text-cream-faint hover:text-cream transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div className="flex flex-wrap gap-4 text-sm">
            {customer.phone && (
              <span className="flex items-center gap-1.5 text-cream-faint">
                <Phone size={13} /> {customer.phone}
              </span>
            )}
            {customer.email && (
              <span className="flex items-center gap-1.5 text-cream-faint">
                <Mail size={13} /> {customer.email}
              </span>
            )}
            {customer.address && (
              <span className="flex items-center gap-1.5 text-cream-faint">
                <MapPin size={13} /> {customer.address}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-surface-line bg-surface p-4">
              <p className="text-xs text-cream-faint">Lifetime spend</p>
              <p className="font-display text-lg font-semibold text-cream mt-1">
                {formatMoney(totalSpent, settings.currency)}
              </p>
            </div>
            <div className="rounded-lg border border-surface-line bg-surface p-4">
              <p className="text-xs text-cream-faint">Balance</p>
              <p className="font-display text-lg font-semibold text-turmeric-soft mt-1">
                {formatMoney(customer.balance || 0, settings.currency)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Wallet size={15} className="text-cream-faint shrink-0" />
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
              className="flex-1 bg-surface border border-surface-line rounded-lg px-3 py-2 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
            />
            <button
              onClick={() => {
                if (Number(amount) > 0) onAdjustBalance(customer.id, Number(amount));
                setAmount("");
              }}
              className="text-xs px-3 py-2 rounded-lg bg-cardamom/15 border border-cardamom/40 text-cardamom-soft hover:bg-cardamom/25 transition-colors"
            >
              Add credit
            </button>
            <button
              onClick={() => {
                if (Number(amount) > 0) onAdjustBalance(customer.id, -Number(amount));
                setAmount("");
              }}
              className="text-xs px-3 py-2 rounded-lg bg-chili/15 border border-chili/40 text-chili-soft hover:bg-chili/25 transition-colors"
            >
              Deduct
            </button>
          </div>

          <div>
            <p className="text-xs uppercase tracking-wide text-cream-faint mb-2">Order history</p>
            {history.length === 0 ? (
              <p className="text-sm text-cream-faint">No orders yet.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {history.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between text-sm rounded-lg border border-surface-line px-3 py-2"
                  >
                    <div>
                      <p className="text-cream">{o.id}</p>
                      <p className="text-xs text-cream-faint">{formatDateTime(o.createdAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-cream">{formatMoney(o.total, settings.currency)}</p>
                      <p className="text-xs text-cream-faint capitalize">{o.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
