import { useMemo, useState } from "react";
import { Search, CalendarDays, X, ArrowRight } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import OrderCard from "../components/orders/OrderCard";
import OrderDetailsModal from "../components/orders/OrderDetailsModal";
import CancelOrderModal from "../components/orders/CancelOrderModal";
import StatusBadge from "../components/common/StatusBadge";
import ReceiptPrintable from "../components/common/ReceiptPrintable";
import { useOrders } from "../context/OrdersContext";
import { useSettings } from "../context/SettingsContext";
import { formatTime, isSameDay, todayYmd } from "../utils/format";
import { printElement } from "../utils/exportFile";

const TABS = [
  { id: "new", label: "New" },
  { id: "active", label: "Active" },
  { id: "kitchen", label: "Kitchen" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export default function Orders() {
  const { orders, advanceStatus, cancelOrder } = useOrders();
  const { settings } = useSettings();

  const [tab, setTab] = useState("new");
  const [query, setQuery] = useState("");
  const [dateFilter, setDateFilter] = useState(""); // "" = all dates
  const [viewOrder, setViewOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);

  const matchesFilters = (o) => {
    if (dateFilter && !isSameDay(o.createdAt, dateFilter)) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      if (!o.id.toLowerCase().includes(q) && !o.customerName.toLowerCase().includes(q)) return false;
    }
    return true;
  };

  const byTab = useMemo(() => {
    const filtered = orders.filter(matchesFilters);
    return {
      new: filtered.filter((o) => o.status === "new"),
      active: filtered.filter((o) => o.status === "preparing" || o.status === "ready"),
      kitchen: filtered.filter((o) => ["new", "preparing", "ready"].includes(o.status)),
      completed: filtered.filter((o) => o.status === "completed"),
      cancelled: filtered.filter((o) => o.status === "cancelled"),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, query, dateFilter]);

  const handlePrint = (order) => {
    setPrintOrder(order);
    window.setTimeout(() => printElement("print-area"), 60);
  };

  const handleCancelConfirm = (id, reason) => {
    cancelOrder(id, reason);
    setCancelTarget(null);
    setViewOrder(null);
  };

  const list = tab === "kitchen" ? [] : byTab[tab];

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title="Orders" subtitle="New, active, completed & cancelled orders" />

        <main className="flex-1 min-w-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 overflow-y-auto">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex items-center gap-2 bg-surface border border-surface-line rounded-lg px-3 py-2.5 flex-1">
              <Search size={16} className="text-cream-faint shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by order ID or customer..."
                className="bg-transparent outline-none text-sm text-cream placeholder:text-cream-faint w-full"
              />
            </div>
            <div className="flex items-center gap-2 bg-surface border border-surface-line rounded-lg px-3 py-2.5">
              <CalendarDays size={16} className="text-cream-faint shrink-0" />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="bg-transparent outline-none text-sm text-cream w-full [color-scheme:dark]"
              />
              {dateFilter && (
                <button onClick={() => setDateFilter("")} className="text-cream-faint hover:text-cream">
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              onClick={() => setDateFilter(todayYmd())}
              className="shrink-0 text-sm px-4 py-2.5 rounded-lg border border-surface-line text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
            >
              Today
            </button>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 flex items-center gap-2 text-sm px-3.5 py-2 rounded-lg border transition-colors ${
                  tab === t.id
                    ? "bg-surface-raised border-turmeric/50 text-cream font-medium"
                    : "border-surface-line text-cream-faint hover:text-cream"
                }`}
              >
                {t.label}
                <span className="text-xs text-cream-faint">({byTab[t.id].length})</span>
              </button>
            ))}
          </div>

          {tab === "kitchen" ? (
            <KitchenBoard orders={byTab.kitchen} onAdvance={advanceStatus} onView={setViewOrder} />
          ) : list.length === 0 ? (
            <div className="rounded-xl border border-dashed border-surface-line p-12 text-center">
              <p className="text-sm text-cream-faint">No orders in this view.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {list.map((order) => (
                <OrderCard key={order.id} order={order} onView={setViewOrder} onPrint={handlePrint} />
              ))}
            </div>
          )}
        </main>
      </div>

      {viewOrder && (
        <OrderDetailsModal
          order={orders.find((o) => o.id === viewOrder.id) || viewOrder}
          onClose={() => setViewOrder(null)}
          onAdvance={(id) => {
            advanceStatus(id);
          }}
          onCancel={(order) => setCancelTarget(order)}
          onPrint={handlePrint}
        />
      )}

      {cancelTarget && (
        <CancelOrderModal
          order={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancelConfirm}
        />
      )}

      <ReceiptPrintable order={printOrder} settings={settings} />
    </div>
  );
}

function KitchenBoard({ orders, onAdvance, onView }) {
  const columns = [
    { status: "new", title: "New" },
    { status: "preparing", title: "Preparing" },
    { status: "ready", title: "Ready" },
  ];
  const nextLabel = { new: "Start preparing", preparing: "Mark ready", ready: "Mark completed" };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {columns.map((col) => (
        <div key={col.status} className="rounded-xl border border-surface-line bg-surface p-4 min-h-[200px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-cream text-sm">{col.title}</h3>
            <StatusBadge status={col.status} />
          </div>
          <div className="space-y-3">
            {orders
              .filter((o) => o.status === col.status)
              .map((o) => (
                <div
                  key={o.id}
                  className="ticket-edge rounded-lg border border-dashed border-surface-line bg-surface-raised px-4 py-3"
                >
                  <button onClick={() => onView(o)} className="text-left w-full">
                    <p className="text-sm font-medium text-cream">{o.id}</p>
                    <p className="text-xs text-cream-faint mt-0.5">
                      {o.items.length} item(s) · {formatTime(o.createdAt)}
                    </p>
                    <p className="text-xs text-cream-faint">{o.customerName}</p>
                  </button>
                  <button
                    onClick={() => onAdvance(o.id)}
                    className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-turmeric/15 border border-turmeric/40 text-xs text-turmeric-soft hover:bg-turmeric/25 transition-colors"
                  >
                    {nextLabel[o.status]}
                    <ArrowRight size={12} />
                  </button>
                </div>
              ))}
            {orders.filter((o) => o.status === col.status).length === 0 && (
              <p className="text-xs text-cream-faint text-center py-6">Nothing here</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
