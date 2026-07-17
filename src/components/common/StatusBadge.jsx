const STYLES = {
  new: "text-chili-soft bg-chili/10 border-chili/40",
  preparing: "text-turmeric-soft bg-turmeric/10 border-turmeric/40",
  ready: "text-cardamom-soft bg-cardamom/10 border-cardamom/40",
  completed: "text-cardamom-soft bg-cardamom/10 border-cardamom/40",
  cancelled: "text-cream-faint bg-surface-raised border-surface-line",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`text-[10px] uppercase tracking-wide font-semibold border rounded-full px-2.5 py-1 whitespace-nowrap ${
        STYLES[status] || STYLES.new
      }`}
    >
      {status}
    </span>
  );
}
