import { useState } from "react";
import ModalShell from "./ModalShell";
import CategoryStamp from "../common/CategoryStamp";

const COLORS = [
  { id: "turmeric", label: "Turmeric" },
  { id: "cardamom", label: "Cardamom" },
  { id: "chili", label: "Chili" },
];

export default function CategoryFormModal({ initial, onSave, onClose }) {
  const isEdit = Boolean(initial);
  const [name, setName] = useState(initial?.name || "");
  const [label, setLabel] = useState(initial?.label || "");
  const [color, setColor] = useState(initial?.color || "turmeric");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }
    onSave({ name, label, color });
  };

  return (
    <ModalShell
      title={isEdit ? "Edit category" : "Add category"}
      subtitle={isEdit ? initial.name : "Create a new menu category"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">
            Category name
          </label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Bariis"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">
            Short label
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Rice"
            className="w-full bg-surface border border-surface-line rounded-lg px-4 py-2.5 text-sm text-cream placeholder:text-cream-faint outline-none focus:border-turmeric/50"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs uppercase tracking-wide text-cream-faint">Color tag</label>
          <div className="flex items-center gap-3">
            {COLORS.map((c) => (
              <button
                type="button"
                key={c.id}
                onClick={() => setColor(c.id)}
                className={`flex flex-col items-center gap-1.5 px-2 py-2 rounded-lg border transition-colors ${
                  color === c.id
                    ? "border-turmeric/60 bg-surface-raised"
                    : "border-transparent hover:bg-surface"
                }`}
              >
                <CategoryStamp label={name || c.label} color={c.id} size="sm" />
                <span className="text-[11px] text-cream-faint">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-xs text-chili-soft">{error}</p>}

        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-turmeric text-ink font-display font-semibold hover:bg-turmeric-soft transition-colors"
        >
          {isEdit ? "Save changes" : "Add category"}
        </button>
      </form>
    </ModalShell>
  );
}
