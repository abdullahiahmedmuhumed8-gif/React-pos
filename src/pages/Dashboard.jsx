import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Wallet, Receipt, Users, TrendingUp, AlertTriangle } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import StatCard from "../components/common/StatCard";
import OrderCard from "../components/orders/OrderCard";
import ReceiptPrintable from "../components/common/ReceiptPrintable";
import { useAuth } from "../context/AuthContext";
import { useMenu } from "../context/MenuContext";
import { useOrders } from "../context/OrdersContext";
import { useCustomers } from "../context/CustomersContext";
import { useInventory } from "../context/InventoryContext";
import { useSettings } from "../context/SettingsContext";
import { formatMoney, isSameDay, todayYmd } from "../utils/format";
import { dailySalesSeries, bestSelling, completedOnly } from "../utils/reports";
import { printElement } from "../utils/exportFile";

export default function Dashboard() {
  const { user } = useAuth();
  const { menuCategories } = useMenu();
  const { orders } = useOrders();
  const { customers } = useCustomers();
  const { lowStockItems } = useInventory();
  const { settings } = useSettings();
  const navigate = useNavigate();
  const [printOrder, setPrintOrder] = useState(null);

  const today = todayYmd();
  const todaysOrders = orders.filter((o) => isSameDay(o.createdAt, today) && o.status === "completed");
  const salesToday = todaysOrders.reduce((s, o) => s + o.total, 0);
  const allCompleted = completedOnly(orders);
  const totalRevenue = allCompleted.reduce((s, o) => s + o.total, 0);

  const weekly = dailySalesSeries(orders, 7);
  const maxSale = Math.max(1, ...weekly.map((d) => d.total));
  const best = bestSelling(orders, 5);
  const recent = [...orders].slice(0, 5);

  const handlePrint = (order) => {
    setPrintOrder(order);
    window.setTimeout(() => printElement("print-area"), 60);
  };

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Topbar
          title={`Habari, ${user?.name?.split(" ")[0] ?? "there"}`}
          subtitle="Here's how service is going today"
        />

        <main className="px-4 sm:px-6 md:px-8 py-5 sm:py-8 space-y-8 animate-fade-up">
          {/* Stat row */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Wallet}
              label="Sales today"
              value={formatMoney(salesToday, settings.currency)}
              sublabel="Completed orders"
              accent="turmeric"
            />
            <StatCard
              icon={Receipt}
              label="Total orders"
              value={orders.length}
              sublabel="All time"
              accent="cardamom"
            />
            <StatCard
              icon={Users}
              label="Total customers"
              value={customers.length}
              sublabel="Registered profiles"
              accent="turmeric"
            />
            <StatCard
              icon={TrendingUp}
              label="Total revenue"
              value={formatMoney(totalRevenue, settings.currency)}
              sublabel="Completed orders, all time"
              accent="chili"
            />
          </section>

          {lowStockItems.length > 0 && (
            <button
              onClick={() => navigate("/inventory")}
              className="w-full flex items-center gap-3 rounded-lg border border-chili/40 bg-chili/10 px-4 py-3 text-left hover:bg-chili/15 transition-colors"
            >
              <AlertTriangle size={16} className="text-chili-soft shrink-0" />
              <p className="text-sm text-chili-soft">
                {lowStockItems.length} item(s) low on stock — {lowStockItems.map((i) => i.name).join(", ")}
              </p>
            </button>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Weekly sales */}
            <section className="xl:col-span-2 rounded-xl border border-surface-line bg-surface p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-lg font-semibold text-cream">Last 7 days</h2>
                <span className="text-xs text-cream-faint">{settings.currency}</span>
              </div>
              <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-36 sm:h-44">
                {weekly.map((d) => (
                  <div key={d.key} className="flex flex-col items-center gap-2 flex-1">
                    <span className="text-xs font-mono text-cream-faint">
                      {d.total >= 1000 ? `${(d.total / 1000).toFixed(0)}k` : d.total}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-turmeric to-turmeric-soft"
                      style={{ height: `${(d.total / maxSale) * 100}%`, minHeight: d.total > 0 ? "4px" : "0" }}
                    />
                    <span className="text-xs text-cream-faint">{d.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Best sellers */}
            <section className="rounded-xl border border-surface-line bg-surface p-4 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-cream mb-5">Best selling products</h2>
              {best.length === 0 ? (
                <p className="text-sm text-cream-faint">No completed sales yet.</p>
              ) : (
                <div className="space-y-3">
                  {best.map((p, idx) => (
                    <div
                      key={p.itemId}
                      className="flex items-center gap-3 rounded-lg border border-surface-line px-3 py-2.5 hover:border-turmeric/40 transition-colors"
                    >
                      <span className="font-mono text-xs text-cream-faint w-4">{idx + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-cream truncate">{p.name}</p>
                        <p className="text-xs text-cream-faint">{p.qty} sold</p>
                      </div>
                      <span className="font-mono text-xs text-turmeric-soft">
                        {formatMoney(p.revenue, settings.currency)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Recent orders */}
          <section className="rounded-xl border border-surface-line bg-surface p-4 sm:p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-semibold text-cream">Recent orders</h2>
              <button
                onClick={() => navigate("/orders")}
                className="text-sm text-turmeric-soft hover:text-turmeric transition-colors"
              >
                View all
              </button>
            </div>
            {recent.length === 0 ? (
              <p className="text-sm text-cream-faint">
                No orders yet. Head to the POS screen to take your first order.
              </p>
            ) : (
              <div className="space-y-3">
                {recent.map((order) => (
                  <OrderCard key={order.id} order={order} onView={() => navigate("/orders")} onPrint={handlePrint} />
                ))}
              </div>
            )}
          </section>

          <p className="text-xs text-cream-faint">{menuCategories.length} menu categories configured</p>
        </main>
      </div>

      <ReceiptPrintable order={printOrder} settings={settings} />
    </div>
  );
}
