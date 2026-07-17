import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutGrid,
  ShoppingBag,
  UtensilsCrossed,
  ClipboardList,
  Users,
  Boxes,
  BarChart3,
  Settings,
  LogOut,
  Menu as MenuIcon,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "../../hooks/useTranslation";

const navItems = [
  { key: "dashboard", icon: LayoutGrid, to: "/dashboard" },
  { key: "pos", icon: ShoppingBag, to: "/pos" },
  { key: "menu", icon: UtensilsCrossed, to: "/menu" },
  { key: "orders", icon: ClipboardList, to: "/orders" },
  { key: "customers", icon: Users, to: "/customers" },
  { key: "inventory", icon: Boxes, to: "/inventory" },
  { key: "reports", icon: BarChart3, to: "/reports" },
  { key: "settings", icon: Settings, to: "/settings" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const t = useTranslation();
  const [open, setOpen] = useState(false);

  const brand = (
    <div className="px-6 py-6 border-b border-surface-line">
      <p className="font-display text-xl font-semibold text-cream tracking-tight">
        Hilib<span className="text-turmeric">POS</span>
      </p>
      <p className="text-xs text-cream-faint mt-1">Eastleigh, Nairobi</p>
    </div>
  );

  const nav = (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {navItems.map(({ key, icon: Icon, to }) => (
        <NavLink
          key={key}
          to={to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              isActive
                ? "bg-surface text-cream font-medium border border-surface-line"
                : "text-cream-faint hover:bg-surface hover:text-cream"
            }`
          }
        >
          <Icon size={18} strokeWidth={2} />
          {t(key)}
        </NavLink>
      ))}
    </nav>
  );

  const footer = (
    <div className="px-3 py-4 border-t border-surface-line">
      <div className="flex items-center gap-3 px-3 py-2 mb-2">
        <div className="w-9 h-9 rounded-full bg-turmeric/15 border border-turmeric/40 flex items-center justify-center font-display text-sm text-turmeric-soft font-semibold">
          {user?.name?.charAt(0) ?? "?"}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-cream truncate">{user?.name}</p>
          <p className="text-xs text-cream-faint">{user?.role}</p>
        </div>
      </div>
      <button
        onClick={logout}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-cream-faint hover:bg-chili/10 hover:text-chili-soft transition-colors"
      >
        <LogOut size={18} strokeWidth={2} />
        {t("logout")}
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden no-print flex items-center justify-between px-4 py-3 border-b border-surface-line bg-ink-soft sticky top-0 z-30">
        <p className="font-display text-lg font-semibold text-cream tracking-tight">
          Hilib<span className="text-turmeric">POS</span>
        </p>
        <button
          onClick={() => setOpen(true)}
          className="w-9 h-9 rounded-lg border border-surface-line flex items-center justify-center text-cream-faint hover:text-cream transition-colors"
        >
          <MenuIcon size={18} />
        </button>
      </div>

      {/* Desktop rail */}
      <aside className="no-print hidden md:flex md:flex-col w-64 shrink-0 border-r border-surface-line bg-ink-soft h-screen sticky top-0">
        {brand}
        {nav}
        {footer}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="no-print md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-ink/80" onClick={() => setOpen(false)} />
          <aside className="relative w-72 max-w-[80%] h-full bg-ink-soft border-r border-surface-line flex flex-col animate-fade-up">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-5 right-4 text-cream-faint hover:text-cream transition-colors"
            >
              <X size={18} />
            </button>
            {brand}
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
