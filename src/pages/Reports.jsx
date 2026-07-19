import { useMemo, useState } from "react";
import { Download, Printer, FileDown, Plus, Trash2 } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import { useOrders } from "../context/OrdersContext";
import { useMenu } from "../context/MenuContext";
import { useExpenses } from "../context/ExpensesContext";
import { useSettings } from "../context/SettingsContext";
import { formatMoney, formatDate } from "../utils/format";
import { exportCSV, printElement } from "../utils/exportFile";
import {
  inRange,
  completedOnly,
  dailySalesSeries,
  weeklySalesSeries,
  monthlySalesSeries,
  productSales,
  categorySales,
  bestSelling,
  profitReport,
  cashierReport,
  paymentReport,
} from "../utils/reports";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "daily", label: "Daily sales" },
  { id: "weekly", label: "Weekly sales" },
  { id: "monthly", label: "Monthly sales" },
  { id: "products", label: "Product sales" },
  { id: "categories", label: "Category sales" },
  { id: "bestsellers", label: "Best sellers" },
  { id: "profit", label: "Profit" },
  { id: "expenses", label: "Expenses" },
  { id: "cashiers", label: "Cashier report" },
  { id: "payments", label: "Payment report" },
];

export default function Reports() {
  const { orders } = useOrders();
  const { items, categories } = useMenu();
  const { expenses, addExpense, deleteExpense } = useExpenses();
  const { settings } = useSettings();

  const [tab, setTab] = useState("overview");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [expenseForm, setExpenseForm] = useState({ category: "", amount: "", note: "" });
  const [expenseError, setExpenseError] = useState("");

  const scoped = useMemo(() => inRange(orders, from, to), [orders, from, to]);
  const completed = completedOnly(scoped);
  const totalRevenue = completed.reduce((s, o) => s + o.total, 0);
  const avgOrder = completed.length ? Math.round(totalRevenue / completed.length) : 0;

  const daily = dailySalesSeries(scoped, 7);
  const weekly = weeklySalesSeries(scoped, 8);
  const monthly = monthlySalesSeries(scoped, 6);
  const products = productSales(scoped);
  const cats = categorySales(scoped, items, categories);
  const best = bestSelling(scoped, 8);
  const profit = profitReport(scoped, items, expenses);
  const cashiers = cashierReport(scoped);
  const payments = paymentReport(scoped);

  const handleAddExpense = (e) => {
    e.preventDefault();
    try {
      addExpense(expenseForm);
      setExpenseForm({ category: "", amount: "", note: "" });
      setExpenseError("");
    } catch (err) {
      setExpenseError(err.message);
    }
  };

  const handleExportCSV = () => {
    const exporters = {
      daily: () => daily.map((d) => ({ date: d.label, total: d.total })),
      weekly: () => weekly.map((w) => ({ week: w.label, total: w.total })),
      monthly: () => monthly.map((m) => ({ month: m.label, total: m.total })),
      products: () => products.map((p) => ({ item: p.name, qty: p.qty, revenue: p.revenue })),
      categories: () => cats.map((c) => ({ category: c.name, qty: c.qty, revenue: c.revenue })),
      bestsellers: () => best.map((p) => ({ item: p.name, qty: p.qty, revenue: p.revenue })),
      cashiers: () => cashiers.map((c) => ({ cashier: c.cashierName, orders: c.orders, revenue: c.revenue })),
      payments: () => payments.map((p) => ({ method: p.method, orders: p.orders, revenue: p.revenue })),
      expenses: () => expenses.map((e) => ({ date: formatDate(e.date), category: e.category, amount: e.amount, note: e.note })),
      profit: () => [
        { metric: "Revenue", value: profit.revenue },
        { metric: "Cost of goods sold", value: profit.cogs },
        { metric: "Gross profit", value: profit.grossProfit },
        { metric: "Expenses", value: profit.expenses },
        { metric: "Net profit", value: profit.netProfit },
      ],
      overview: () =>
        completed.map((o) => ({ order: o.id, date: formatDate(o.createdAt), customer: o.customerName, total: o.total })),
    };
    const rows = (exporters[tab] || exporters.overview)();
    exportCSV(`hilibpos-${tab}-report`, rows);
  };

  return (
    <div className="flex flex-col md:flex-row bg-ink min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title="Reports" subtitle="Sales, profit & performance" />

        <main className="flex-1 min-w-0 px-4 sm:px-6 md:px-8 py-4 sm:py-6 overflow-y-auto">
          {/* Toolbar */}
          <div className="no-print flex flex-col sm:flex-row sm:items-center gap-3 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="bg-surface border border-surface-line rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-turmeric/50 [color-scheme:dark]"
              />
              <span className="text-cream-faint text-sm">to</span>
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="bg-surface border border-surface-line rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-turmeric/50 [color-scheme:dark]"
              />
              {(from || to) && (
                <button
                  onClick={() => {
                    setFrom("");
                    setTo("");
                  }}
                  className="text-xs text-cream-faint hover:text-cream"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 text-sm px-3.5 py-2 rounded-lg border border-surface-line text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
              >
                <Download size={14} />
                Export Excel
              </button>
              <button
                onClick={() => printElement("print-area")}
                className="flex items-center gap-1.5 text-sm px-3.5 py-2 rounded-lg border border-surface-line text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
              >
                <FileDown size={14} />
                Export PDF
              </button>
              <button
                onClick={() => printElement("print-area")}
                className="flex items-center gap-1.5 text-sm px-3.5 py-2 rounded-lg border border-surface-line text-cream-faint hover:text-cream hover:border-turmeric/40 transition-colors"
              >
                <Printer size={14} />
                Print
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="no-print flex items-center gap-2 mb-6 overflow-x-auto pb-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 text-sm px-3.5 py-2 rounded-lg border transition-colors ${
                  tab === t.id
                    ? "bg-surface-raised border-turmeric/50 text-cream font-medium"
                    : "border-surface-line text-cream-faint hover:text-cream"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Printable report area — same content whichever tab is active */}
          <div id="print-area">
            <div className="hidden print:block mb-4">
              <p className="font-display text-lg font-semibold">{settings.restaurantName} — {TABS.find((t) => t.id === tab)?.label}</p>
              <p className="text-xs">{from || "All time"} to {to || "today"}</p>
            </div>

            {tab === "overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <SummaryCard label="Revenue" value={formatMoney(totalRevenue, settings.currency)} />
                  <SummaryCard label="Orders" value={completed.length} />
                  <SummaryCard label="Avg. order" value={formatMoney(avgOrder, settings.currency)} />
                  <SummaryCard label="Net profit" value={formatMoney(profit.netProfit, settings.currency)} />
                </div>
                <BarChart data={daily} currency={settings.currency} title="Last 7 days" />
              </div>
            )}

            {tab === "daily" && <BarChart data={daily} currency={settings.currency} title="Daily sales" />}
            {tab === "weekly" && <BarChart data={weekly} currency={settings.currency} title="Weekly sales" />}
            {tab === "monthly" && <BarChart data={monthly} currency={settings.currency} title="Monthly sales" />}

            {tab === "products" && (
              <SimpleTable
                rows={products}
                columns={[
                  { key: "name", label: "Item" },
                  { key: "qty", label: "Units sold" },
                  { key: "revenue", label: "Revenue", money: true },
                ]}
                currency={settings.currency}
              />
            )}

            {tab === "categories" && (
              <SimpleTable
                rows={cats}
                columns={[
                  { key: "name", label: "Category" },
                  { key: "qty", label: "Units sold" },
                  { key: "revenue", label: "Revenue", money: true },
                ]}
                currency={settings.currency}
              />
            )}

            {tab === "bestsellers" && (
              <div className="space-y-2">
                {best.map((p, idx) => (
                  <div key={p.itemId} className="flex items-center justify-between rounded-lg border border-surface-line bg-surface px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-cream-faint w-5">{idx + 1}</span>
                      <span className="text-cream text-sm">{p.name}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm text-cream">{formatMoney(p.revenue, settings.currency)}</p>
                      <p className="text-xs text-cream-faint">{p.qty} sold</p>
                    </div>
                  </div>
                ))}
                {best.length === 0 && <p className="text-sm text-cream-faint">No sales in this range yet.</p>}
              </div>
            )}

            {tab === "profit" && (
              <div className="max-w-md space-y-1.5 rounded-xl border border-surface-line bg-surface p-4 sm:p-6">
                <Row label="Revenue" value={formatMoney(profit.revenue, settings.currency)} />
                <Row label="Cost of goods sold" value={`-${formatMoney(profit.cogs, settings.currency)}`} />
                <Row label="Gross profit" value={formatMoney(profit.grossProfit, settings.currency)} bold />
                <Row label="Expenses" value={`-${formatMoney(profit.expenses, settings.currency)}`} />
                <div className="border-t border-surface-line my-2" />
                <Row label="Net profit" value={formatMoney(profit.netProfit, settings.currency)} bold accent />
                <p className="text-xs text-cream-faint pt-3">
                  Cost of goods uses each menu item's optional "cost" field, set from the Menu screen.
                </p>
              </div>
            )}

            {tab === "expenses" && (
              <div className="space-y-6">
                <form onSubmit={handleAddExpense} className="no-print flex flex-wrap gap-2 items-end">
                  <div className="space-y-1">
                    <label className="text-xs text-cream-faint">Category</label>
                    <input
                      type="text"
                      value={expenseForm.category}
                      onChange={(e) => setExpenseForm((f) => ({ ...f, category: e.target.value }))}
                      placeholder="e.g. Gas, Rent"
                      className="bg-surface border border-surface-line rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-turmeric/50 w-40"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-cream-faint">Amount</label>
                    <input
                      type="number"
                      value={expenseForm.amount}
                      onChange={(e) => setExpenseForm((f) => ({ ...f, amount: e.target.value }))}
                      className="bg-surface border border-surface-line rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-turmeric/50 w-28 font-mono"
                    />
                  </div>
                  <div className="space-y-1 flex-1 min-w-[140px]">
                    <label className="text-xs text-cream-faint">Note</label>
                    <input
                      type="text"
                      value={expenseForm.note}
                      onChange={(e) => setExpenseForm((f) => ({ ...f, note: e.target.value }))}
                      className="bg-surface border border-surface-line rounded-lg px-3 py-2 text-sm text-cream outline-none focus:border-turmeric/50 w-full"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-turmeric text-ink font-medium text-sm hover:bg-turmeric-soft transition-colors"
                  >
                    <Plus size={14} />
                    Add
                  </button>
                </form>
                {expenseError && <p className="text-xs text-chili-soft">{expenseError}</p>}

                <div className="rounded-xl border border-surface-line bg-surface overflow-x-auto">
                  <table className="w-full min-w-[480px] text-sm">
                    <thead>
                      <tr className="border-b border-surface-line text-left text-xs uppercase tracking-wide text-cream-faint">
                        <th className="px-3 sm:px-5 py-3 font-medium">Date</th>
                        <th className="px-3 sm:px-5 py-3 font-medium">Category</th>
                        <th className="px-3 sm:px-5 py-3 font-medium">Amount</th>
                        <th className="px-3 sm:px-5 py-3 font-medium hidden sm:table-cell">Note</th>
                        <th className="px-3 sm:px-5 py-3 no-print" />
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-8 text-center text-cream-faint">
                            No expenses recorded yet.
                          </td>
                        </tr>
                      ) : (
                        expenses.map((e) => (
                          <tr key={e.id} className="border-b border-surface-line last:border-b-0">
                            <td className="px-3 sm:px-5 py-3 text-cream-faint">{formatDate(e.date)}</td>
                            <td className="px-3 sm:px-5 py-3 text-cream">{e.category}</td>
                            <td className="px-3 sm:px-5 py-3 font-mono text-chili-soft">
                              -{formatMoney(e.amount, settings.currency)}
                            </td>
                            <td className="px-3 sm:px-5 py-3 text-cream-faint hidden sm:table-cell">{e.note || "—"}</td>
                            <td className="px-3 sm:px-5 py-3 no-print text-right">
                              <button
                                onClick={() => deleteExpense(e.id)}
                                className="text-cream-faint hover:text-chili-soft transition-colors"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "cashiers" && (
              <SimpleTable
                rows={cashiers}
                columns={[
                  { key: "cashierName", label: "Cashier" },
                  { key: "orders", label: "Orders" },
                  { key: "revenue", label: "Revenue", money: true },
                ]}
                currency={settings.currency}
              />
            )}

            {tab === "payments" && (
              <SimpleTable
                rows={payments}
                columns={[
                  { key: "method", label: "Method", capitalize: true },
                  { key: "orders", label: "Orders" },
                  { key: "revenue", label: "Revenue", money: true },
                ]}
                currency={settings.currency}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-xl border border-surface-line bg-surface p-5">
      <p className="text-xs uppercase tracking-wider text-cream-faint">{label}</p>
      <p className="font-display text-xl font-semibold text-cream mt-2">{value}</p>
    </div>
  );
}

function Row({ label, value, bold, accent }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`text-sm ${bold ? "text-cream font-medium" : "text-cream-faint"}`}>{label}</span>
      <span
        className={`font-mono text-sm ${accent ? "text-turmeric-soft" : "text-cream"} ${bold ? "font-semibold" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

function BarChart({ data, title }) {
  const max = Math.max(1, ...data.map((d) => d.total));
  return (
    <section className="rounded-xl border border-surface-line bg-surface p-4 sm:p-6">
      <h2 className="font-display text-lg font-semibold text-cream mb-6">{title}</h2>
      <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-36 sm:h-44">
        {data.map((d) => (
          <div key={d.key} className="flex flex-col items-center gap-2 flex-1">
            <span className="text-xs font-mono text-cream-faint">
              {d.total >= 1000 ? `${(d.total / 1000).toFixed(0)}k` : d.total}
            </span>
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-turmeric to-turmeric-soft"
              style={{ height: `${(d.total / max) * 100}%`, minHeight: d.total > 0 ? "4px" : "0" }}
            />
            <span className="text-xs text-cream-faint">{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function SimpleTable({ rows, columns, currency }) {
  if (rows.length === 0) {
    return <p className="text-sm text-cream-faint">No data for this range yet.</p>;
  }
  return (
    <div className="rounded-xl border border-surface-line bg-surface overflow-x-auto">
      <table className="w-full min-w-[480px] text-sm">
        <thead>
          <tr className="border-b border-surface-line text-left text-xs uppercase tracking-wide text-cream-faint">
            {columns.map((c) => (
              <th key={c.key} className="px-3 sm:px-5 py-3 font-medium">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx} className="border-b border-surface-line last:border-b-0">
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`px-3 sm:px-5 py-3 ${c.money ? "font-mono text-cream" : "text-cream-faint"} ${
                    c.capitalize ? "capitalize" : ""
                  }`}
                >
                  {c.money ? formatMoney(row[c.key], currency) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
