import { Search, Bell } from "lucide-react";

export default function Topbar({ title, subtitle }) {
  const today = new Date().toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="flex items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 md:px-8 py-4 sm:py-5 border-b border-surface-line">
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-lg sm:text-xl md:text-2xl font-semibold text-cream truncate">{title}</h1>
        <p className="text-xs sm:text-sm text-cream-faint mt-0.5 truncate">{subtitle ?? today}</p>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <div className="hidden lg:flex items-center gap-2 bg-surface border border-surface-line rounded-lg px-3 py-2 w-56">
          <Search size={16} className="text-cream-faint" />
          <input
            type="text"
            placeholder="Search orders, items..."
            className="bg-transparent outline-none text-sm text-cream placeholder:text-cream-faint w-full"
          />
        </div>
        <button className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-surface border border-surface-line flex items-center justify-center text-cream-faint hover:text-cream transition-colors shrink-0">
          <Bell size={18} />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-chili" />
        </button>
      </div>
    </header>
  );
}
