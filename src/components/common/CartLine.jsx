import { Plus, Minus, X } from "lucide-react";

export default function CartLine({ line, onIncrement, onDecrement, onRemove }) {
  const { item, qty } = line;

  return (
    <div className="flex items-center gap-3 py-3 border-b border-surface-line last:border-b-0">
      <span className="text-xl leading-none shrink-0">{item.image}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-cream truncate">{item.name}</p>
        <p className="text-xs font-mono text-cream-faint">
          KES {item.price.toLocaleString()} × {qty}
        </p>
      </div>
      <div className="flex items-center gap-2 lg:gap-1.5 shrink-0">
        <button
          onClick={() => onDecrement(item.id)}
          className="w-8 h-8 lg:w-6 lg:h-6 rounded-md bg-surface-raised border border-surface-line flex items-center justify-center text-cream-faint hover:text-cream transition-colors"
        >
          <Minus size={12} />
        </button>
        <span className="w-5 text-center text-sm font-mono text-cream">{qty}</span>
        <button
          onClick={() => onIncrement(item)}
          className="w-8 h-8 lg:w-6 lg:h-6 rounded-md bg-surface-raised border border-surface-line flex items-center justify-center text-cream-faint hover:text-cream transition-colors"
        >
          <Plus size={12} />
        </button>
        <button
          onClick={() => onRemove(item.id)}
          className="w-8 h-8 lg:w-6 lg:h-6 rounded-md flex items-center justify-center text-cream-faint hover:text-chili-soft transition-colors ml-1"
        >
          <X size={13} />
        </button>
      </div>
    </div>
  );
}
