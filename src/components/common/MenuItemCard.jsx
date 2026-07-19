export default function MenuItemCard({ item, onAdd }) {
  return (
    <button
      onClick={() => onAdd(item)}
      className="group text-left rounded-xl border border-surface-line bg-surface p-3 sm:p-4 hover:border-turmeric/40 hover:bg-surface-raised transition-colors flex flex-col gap-2 sm:gap-3"
    >
      <div className="flex items-start justify-between">
        <span className="text-3xl leading-none">{item.image}</span>
        <span className="font-mono text-sm text-turmeric-soft">
          {item.price.toLocaleString()}
        </span>
      </div>
      <div>
        <p className="text-sm font-medium text-cream leading-snug">{item.name}</p>
        <p className="text-xs text-cream-faint mt-1 line-clamp-2">{item.description}</p>
      </div>
    </button>
  );
}
