import { useState } from "react";
import ModalShell from "./ModalShell";

export default function ItemFormModal({ initial, categories, defaultCategoryId, onSave, onClose }) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState(initial?.name || "");
  const [description, setDescription] = useState(initial?.description || "");
  const [price, setPrice] = useState(initial?.price ?? "");
  const [image, setImage] = useState(initial?.image || "🍽️");
  const [categoryId, setCategoryId] = useState(initial?.categoryId || defaultCategoryId || categories[0]?.id || "");
  const [group, setGroup] = useState(initial?.group || "");
  const [available, setAvailable] = useState(initial?.available ?? true);
  const [cost, setCost] = useState(initial?.cost ?? "");
  const [trackStock, setTrackStock] = useState(initial?.stock !== undefined && initial?.stock !== null);
  const [stock, setStock] = useState(initial?.stock ?? "");
  const [lowStockThreshold, setLowStockThreshold] = useState(initial?.lowStockThreshold ?? "");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("Item name is required.");
    if (!categoryId) return setError("Choose a category.");
    if (price === "" || Number.isNaN(Number(price)) || Number(price) < 0) {
      return setError("Enter a valid price.");
    }
    onSave({
      name,
      description,
      price: Number(price),
      image,
      categoryId,
      group,
      available,
      cost: cost === "" ? 0 : Number(cost),
      stock: trackStock ? Number(stock) || 0 : undefined,
      lowStockThreshold: trackStock && lowStockThreshold !== "" ? Number(lowStockThreshold) : undefined,
    });
  };

  return (
    <ModalShell
      title={isEdit ? "Edit item" : "Add item"}
      subtitle={isEdit ? initial.name : "Create a new menu item"}
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-[80px_1fr] gap-3">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wide text-cream-faint">Icon</label>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              maxLength={4}
              className="w-full bg-surface border border-surface-line rounded-lg px-3 py-2.5 text-xl text-center outline-none focus:border-turmeric/50"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wide text-cream-faint">Item name</label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Hilib Ari"
              className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Grilled goat meat, bone-in cuts"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wide text-cream-faint">
              Price (KES)
            </label>
            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wide text-cream-faint">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream outline-none focus:border-turmeric/50"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wide text-cream-faint">
              Cost <span className="normal-case text-cream-faint/70">(optional, for profit reports)</span>
            </label>
            <input
              type="number"
              min="0"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="0"
              className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wide text-cream-faint">Sub-group</label>
            <input
              type="text"
              value={group}
              onChange={(e) => setGroup(e.target.value)}
              placeholder="e.g. Soda, Juice"
              className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
            />
          </div>
        </div>

        <div className="rounded-lg border border-surface-line p-3.5 space-y-3">
          <label className="flex items-center gap-2.5 text-sm text-cream-faint cursor-pointer select-none">
            <input
              type="checkbox"
              checked={trackStock}
              onChange={(e) => setTrackStock(e.target.checked)}
              className="w-4 h-4 rounded accent-turmeric"
            />
            Track stock for this item (Inventory)
          </label>
          {trackStock && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wide text-cream-faint">Current stock</label>
                <input
                  type="number"
                  min="0"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  placeholder="0"
                  className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs uppercase tracking-wide text-cream-faint">Low stock at</label>
                <input
                  type="number"
                  min="0"
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(e.target.value)}
                  placeholder="10"
                  className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50 font-mono"
                />
              </div>
            </div>
          )}
        </div>

        <label className="flex items-center gap-2.5 text-sm text-cream-faint cursor-pointer select-none">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
            className="w-4 h-4 rounded accent-turmeric"
          />
          Available on the POS screen
        </label>

        {error && <p className="text-xs text-chili-soft">{error}</p>}

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-turmeric text-ink font-display font-semibold hover:bg-turmeric-soft transition-colors"
        >
          {isEdit ? "Save changes" : "Add item"}
        </button>
      </form>
    </ModalShell>
  );
}
