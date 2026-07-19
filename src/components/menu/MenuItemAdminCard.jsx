import { Pencil, Trash2, Eye, EyeOff } from "lucide-react";

export default function MenuItemAdminCard({ item, onEdit, onDelete, onToggleAvailability }) {
  return (
    <div
      className={`group relative rounded-xl border p-3 sm:p-4 flex flex-col gap-2 sm:gap-3 transition-colors ${
        item.available
          ? "border-surface-line bg-surface"
          : "border-surface-line bg-surface/50"
      }`}
    >
      <div className="flex items-start justify-between">
        <span className={`text-3xl leading-none ${item.available ? "" : "grayscale opacity-50"}`}>
          {item.image}
        </span>
        <span className="font-mono text-sm text-turmeric-soft">
          {item.price.toLocaleString()}
        </span>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-cream leading-snug">{item.name}</p>
          {item.group && (
            <span className="shrink-0 text-[10px] uppercase tracking-wide text-cream-faint border border-surface-line rounded px-1.5 py-0.5">
              {item.group}
            </span>
          )}
        </div>
        <p className="text-xs text-cream-faint mt-1 line-clamp-2">{item.description}</p>
      </div>

      {!item.available && (
        <span className="text-[10px] uppercase tracking-wide text-chili-soft">
          Unavailable on POS
        </span>
      )}

      <div className="flex items-center gap-2 pt-1 border-t border-surface-line mt-auto">
        <button
          onClick={() => onToggleAvailability(item.id)}
          title={item.available ? "Mark unavailable" : "Mark available"}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-1.5 rounded-lg text-xs text-cream-faint hover:text-cream hover:bg-surface-raised transition-colors"
        >
          {item.available ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
        <button
          onClick={() => onEdit(item)}
          title="Edit item"
          className="flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-1.5 rounded-lg text-xs text-cream-faint hover:text-turmeric-soft hover:bg-surface-raised transition-colors"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => onDelete(item)}
          title="Delete item"
          className="flex-1 flex items-center justify-center gap-1.5 py-2 sm:py-1.5 rounded-lg text-xs text-cream-faint hover:text-chili-soft hover:bg-surface-raised transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
