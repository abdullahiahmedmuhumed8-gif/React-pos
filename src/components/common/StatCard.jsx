export default function StatCard({ icon: Icon, label, value, sublabel, accent = "turmeric" }) {
  const accentText = {
    turmeric: "text-turmeric-soft",
    cardamom: "text-cardamom-soft",
    chili: "text-chili-soft",
  }[accent];

  return (
    <div className="rounded-xl border border-surface-line bg-surface p-4 sm:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-cream-faint">{label}</span>
        {Icon && <Icon size={18} className={accentText} strokeWidth={2} />}
      </div>
      <div>
        <p className="font-display text-2xl font-semibold text-cream">{value}</p>
        {sublabel && <p className="text-xs text-cream-faint mt-1">{sublabel}</p>}
      </div>
    </div>
  );
}
