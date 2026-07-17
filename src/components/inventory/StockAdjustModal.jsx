import { useState } from "react";
import ModalShellBase from "../menu/ModalShell";

export default function StockAdjustModal({ type, item, suppliers, onSave, onClose }) {
  const isIn = type === "in";
  const [qty, setQty] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [unitCost, setUnitCost] = useState("");
  const [reason, setReason] = useState(isIn ? "Purchase" : "Waste / spoilage");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!qty || Number(qty) <= 0) return setError("Enter a quantity greater than zero.");
    onSave({
      itemId: item.id,
      qty: Number(qty),
      supplierId: isIn ? supplierId || null : null,
      unitCost: isIn ? unitCost : undefined,
      reason,
      note,
    });
  };

  return (
    <ModalShellBase title={isIn ? "Stock in" : "Stock out"} subtitle={item.name} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 rounded-lg border border-surface-line bg-surface px-4 py-3">
          <span className="text-2xl">{item.image}</span>
          <div>
            <p className="text-sm text-cream">{item.name}</p>
            <p className="text-xs text-cream-faint">Current stock: {item.stock ?? 0}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Quantity</label>
          <input
            autoFocus
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            placeholder="0"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
          />
        </div>

        {isIn && (
          <>
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wide text-cream-faint">Supplier (optional)</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream outline-none focus:border-turmeric/50"
              >
                <option value="">No supplier</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs uppercase tracking-wide text-cream-faint">Unit cost (optional)</label>
              <input
                type="number"
                min="0"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                placeholder="0"
                className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
              />
            </div>
          </>
        )}

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Reason</label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream outline-none focus:border-turmeric/50"
          >
            {isIn ? (
              <>
                <option>Purchase</option>
                <option>Return to stock</option>
                <option>Stock count correction</option>
              </>
            ) : (
              <>
                <option>Waste / spoilage</option>
                <option>Damaged</option>
                <option>Internal use</option>
                <option>Stock count correction</option>
              </>
            )}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Note (optional)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>

        {error && <p className="text-xs text-chili-soft">{error}</p>}

        <button
          type="submit"
          className={`w-full py-3 rounded-xl font-display font-semibold transition-colors ${
            isIn
              ? "bg-cardamom text-ink hover:bg-cardamom-soft"
              : "bg-chili text-cream hover:bg-chili-soft"
          }`}
        >
          {isIn ? "Confirm stock in" : "Confirm stock out"}
        </button>
      </form>
    </ModalShellBase>
  );
}
