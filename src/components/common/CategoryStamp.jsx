const colorMap = {
  turmeric: "border-turmeric text-turmeric-soft bg-turmeric/10",
  cardamom: "border-cardamom text-cardamom-soft bg-cardamom/10",
  chili: "border-chili text-chili-soft bg-chili/10",
};

export default function CategoryStamp({ label, color = "turmeric", size = "md" }) {
  const sizeClasses = size === "sm" ? "w-10 h-10 text-[10px]" : "w-14 h-14 text-xs";

  return (
    <div
      className={`shrink-0 rounded-full border-2 border-dashed flex items-center justify-center font-display font-semibold uppercase tracking-wide text-center leading-none ${sizeClasses} ${colorMap[color] || colorMap.turmeric}`}
    >
      {label.slice(0, 3)}
    </div>
  );
}
