import { Search, Bell } from "lucide-react";

export default function Topbar({ title, subtitle }) {
  const today = new Date().toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="flex items-center justify-between gap-4 px-6 md:px-8 py-5 border-b border-surface-line">
      <div>
        <h1 className="font-display text-xl md:text-2xl font-semibold text-cream">{title}</h1>
        <p className="text-sm text-cream-faint mt-0.5">{subtitle ?? today}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 bg-surface border border-surface-line rounded-lg px-3 py-2 w-56">
          <Search size={16} className="text-cream-faint" />
          <input
            type="text"
            placeholder="Search orders, items..."
            className="bg-transparent outline-none text-sm text-cream placeholder:text-cream-faint w-full"
          />
        </div>
        <button className="relative w-10 h-10 rounded-lg bg-surface border border-surface-line flex items-center justify-center text-cream-faint hover:text-cream transition-colors">
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-chili" />
        </button>
      </div>
    </header>
  );
}
